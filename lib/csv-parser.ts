import Papa from 'papaparse'

// Oracle Recruiting Cloud column names (from Applicant Time Status extract)
const ORACLE_COLUMNS = {
  reqNumber: 'Req #',
  reqTitle: 'Req Title',
  businessJustification: 'Business Justification',
  recruiter: 'Recruiter',
  recruiterEmail: 'Recruiter E-mail Address',
  hiringManager: 'Hiring Manager',
  hiringManagerEmail: 'Hiring Manager E-mail Address',
  department: 'Hiring Manager Department Name',
  candidateType: 'Candidate Person Type',
  fullName: 'Candidate Full Name',
  email: 'Communication Email',
  applicationId: 'Candidate Job Application ID',
  applicationDate: 'Candidate Job Application Date',
  lastUpdateDate: 'Job Application Last Update Date',
  currentState: 'Current State',
  currentPhase: 'Current Phase',
  // Filtering columns
  active: 'Active',
  mergedCandidate: 'Merged Candidate',
  hiredCount: 'Hired Count',
  internalCandidate: 'Internal Candidate',
} as const

export type CandidateStage = 'finalist' | 'interviewed' | 'screened' | 'applied' | 'unknown'

export interface ParsedCandidate {
  fullName: string
  email: string
  candidateType: string | null
  applicationId: string | null
  applicationDate: string | null
  currentState: string | null
  currentPhase: string | null
  stage: CandidateStage
}

export interface ParsedRequisition {
  reqNumber: string
  title: string
  department: string
  hiringManager: string
  hiringManagerEmail: string | null
  recruiter: string | null
  recruiterEmail: string | null
  businessJustification: string | null
  postedDate: string
  candidates: ParsedCandidate[]
}

export interface ParseResult {
  requisitions: ParsedRequisition[]
  totalCandidates: number
  filteredOut: number
  errors: string[]
}

/**
 * Map Oracle phase/state to a candidate stage.
 *
 * - Phase "Offer" + State contains "Rejected" -> finalist
 * - Phase "Interview" + State contains "Rejected" -> interviewed
 * - Phase "Screen" + State contains "Rejected" -> screened
 * - Phase "New" + State contains "Rejected" -> applied
 * - Everything else -> unknown
 */
export function mapStage(phase: string | null, state: string | null): CandidateStage {
  const normalizedPhase = (phase ?? '').trim().toLowerCase()
  const normalizedState = (state ?? '').trim().toLowerCase()

  const isRejected = normalizedState.includes('rejected')
  if (!isRejected) return 'unknown'

  if (normalizedPhase === 'offer') return 'finalist'
  if (normalizedPhase === 'interview') return 'interviewed'
  if (normalizedPhase === 'screen') return 'screened'
  if (normalizedPhase === 'new') return 'applied'

  return 'unknown'
}

/**
 * Convert an Excel serial date number to a YYYY-MM-DD string.
 * Excel serial dates count days since 1900-01-01 (with a leap year bug).
 */
export function excelSerialToDate(value: string | null): string | null {
  if (!value) return null
  const trimmed = value.trim()

  // If it's already a date string (contains - or /), return as-is
  if (/[\/\-]/.test(trimmed)) return trimmed

  const serial = Number(trimmed)
  if (isNaN(serial) || serial < 1) return trimmed

  // Excel epoch: days since 1900-01-00 (serial 1 = 1900-01-01)
  // JS epoch offset: 25569 days between 1900-01-01 and 1970-01-01
  const date = new Date((serial - 25569) * 86400000)
  return date.toISOString().split('T')[0]
}

function getColumn(row: Record<string, string>, column: string): string {
  return (row[column] ?? '').trim()
}

/**
 * Check if a row should be filtered out (skipped).
 * Returns a reason string if filtered, null if the row should be kept.
 */
function shouldFilterRow(row: Record<string, string>): string | null {
  const active = getColumn(row, ORACLE_COLUMNS.active).toLowerCase()
  if (active === 'yes') return 'active candidate'

  const merged = getColumn(row, ORACLE_COLUMNS.mergedCandidate).toLowerCase()
  if (merged === 'yes') return 'merged candidate'

  const hiredCount = parseInt(getColumn(row, ORACLE_COLUMNS.hiredCount), 10)
  if (!isNaN(hiredCount) && hiredCount > 0) return 'req already filled'

  return null
}

/**
 * Group parsed rows into requisitions with their candidates.
 * Shared logic used by both CSV and XLSX parsers.
 */
export function groupRowsIntoRequisitions(rows: Record<string, string>[]): ParseResult {
  const errors: string[] = []
  let filteredOut = 0

  if (rows.length === 0) {
    errors.push('File contains no data rows')
    return { requisitions: [], totalCandidates: 0, filteredOut: 0, errors }
  }

  // Validate required columns exist
  const headers = Object.keys(rows[0])
  const requiredColumns = [
    ORACLE_COLUMNS.reqNumber,
    ORACLE_COLUMNS.reqTitle,
    ORACLE_COLUMNS.hiringManager,
    ORACLE_COLUMNS.department,
    ORACLE_COLUMNS.fullName,
    ORACLE_COLUMNS.email,
  ]

  for (const col of requiredColumns) {
    if (!headers.includes(col)) {
      errors.push(`Missing required column: "${col}"`)
    }
  }

  if (errors.length > 0) {
    return { requisitions: [], totalCandidates: 0, filteredOut: 0, errors }
  }

  // Group rows by Req #
  const reqMap = new Map<string, ParsedRequisition>()
  let totalCandidates = 0

  for (let i = 0; i < rows.length; i++) {
    const row = rows[i]
    const reqNumber = getColumn(row, ORACLE_COLUMNS.reqNumber)
    const email = getColumn(row, ORACLE_COLUMNS.email)
    const fullName = getColumn(row, ORACLE_COLUMNS.fullName)

    if (!reqNumber) {
      errors.push(`Row ${i + 2}: Missing Req #`)
      continue
    }

    if (!email) {
      errors.push(`Row ${i + 2}: Missing email for candidate "${fullName || 'unknown'}"`)
      continue
    }

    if (!fullName) {
      errors.push(`Row ${i + 2}: Missing candidate name`)
      continue
    }

    // Filter out rows that shouldn't be imported
    const filterReason = shouldFilterRow(row)
    if (filterReason) {
      filteredOut++
      continue
    }

    const phase = getColumn(row, ORACLE_COLUMNS.currentPhase) || null
    const state = getColumn(row, ORACLE_COLUMNS.currentState) || null

    const candidate: ParsedCandidate = {
      fullName,
      email,
      candidateType: getColumn(row, ORACLE_COLUMNS.candidateType) || null,
      applicationId: getColumn(row, ORACLE_COLUMNS.applicationId) || null,
      applicationDate: excelSerialToDate(getColumn(row, ORACLE_COLUMNS.applicationDate) || null),
      currentState: state,
      currentPhase: phase,
      stage: mapStage(phase, state),
    }

    if (reqMap.has(reqNumber)) {
      reqMap.get(reqNumber)!.candidates.push(candidate)
    } else {
      reqMap.set(reqNumber, {
        reqNumber,
        title: getColumn(row, ORACLE_COLUMNS.reqTitle),
        department: getColumn(row, ORACLE_COLUMNS.department),
        hiringManager: getColumn(row, ORACLE_COLUMNS.hiringManager),
        hiringManagerEmail: getColumn(row, ORACLE_COLUMNS.hiringManagerEmail) || null,
        recruiter: getColumn(row, ORACLE_COLUMNS.recruiter) || null,
        recruiterEmail: getColumn(row, ORACLE_COLUMNS.recruiterEmail) || null,
        businessJustification: getColumn(row, ORACLE_COLUMNS.businessJustification) || null,
        postedDate: excelSerialToDate(getColumn(row, ORACLE_COLUMNS.applicationDate) || null) ?? new Date().toISOString().split('T')[0],
        candidates: [candidate],
      })
    }

    totalCandidates++
  }

  return {
    requisitions: Array.from(reqMap.values()),
    totalCandidates,
    filteredOut,
    errors,
  }
}

/**
 * Parse an Oracle Recruiting Cloud CSV string into grouped requisitions
 * with their candidates.
 */
export function parseOracleCSV(csvText: string): ParseResult {
  const parsed = Papa.parse<Record<string, string>>(csvText, {
    header: true,
    skipEmptyLines: true,
    transformHeader: (h) => h.trim(),
  })

  const parseErrors: string[] = []
  if (parsed.errors.length > 0) {
    for (const err of parsed.errors) {
      parseErrors.push(`Row ${err.row}: ${err.message}`)
    }
  }

  const result = groupRowsIntoRequisitions(parsed.data)
  result.errors = [...parseErrors, ...result.errors]
  return result
}
