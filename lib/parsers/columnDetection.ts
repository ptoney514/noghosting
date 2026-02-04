import { ColumnMapping } from '@/types/candidate'

// Common ATS field names for auto-detection
const NAME_PATTERNS = [
  'name', 'full name', 'full_name', 'fullname', 'candidate name', 'candidate_name',
  'applicant name', 'applicant_name', 'first name', 'firstname', 'first_name',
  'candidate', 'applicant'
]

const EMAIL_PATTERNS = [
  'email', 'e-mail', 'email address', 'email_address', 'emailaddress',
  'candidate email', 'candidate_email', 'applicant email', 'contact email'
]

const POSITION_PATTERNS = [
  'position', 'job', 'job title', 'job_title', 'jobtitle', 'role', 'requisition',
  'req', 'job name', 'job_name', 'opening', 'vacancy', 'position title',
  'position_title', 'applied for', 'applied_for', 'job posting'
]

const STATUS_PATTERNS = [
  'status', 'stage', 'candidate status', 'candidate_status', 'application status',
  'application_status', 'pipeline stage', 'pipeline_stage', 'disposition',
  'outcome', 'result', 'current stage', 'current_stage', 'hiring stage'
]

const DATE_PATTERNS = [
  'date', 'applied date', 'applied_date', 'application date', 'application_date',
  'date applied', 'date_applied', 'created', 'created date', 'created_date',
  'submitted', 'submitted date', 'submission date'
]

function normalizeHeader(header: string): string {
  return header.toLowerCase().trim().replace(/[_-]/g, ' ')
}

function findMatch(header: string, patterns: string[]): boolean {
  const normalized = normalizeHeader(header)
  return patterns.some(pattern => {
    const normalizedPattern = normalizeHeader(pattern)
    return normalized === normalizedPattern ||
           normalized.includes(normalizedPattern) ||
           normalizedPattern.includes(normalized)
  })
}

export function detectColumnMapping(headers: string[]): ColumnMapping {
  const mapping: ColumnMapping = {
    name: null,
    email: null,
    position: null,
    status: null,
    appliedDate: null
  }

  for (const header of headers) {
    if (!mapping.email && findMatch(header, EMAIL_PATTERNS)) {
      mapping.email = header
    } else if (!mapping.name && findMatch(header, NAME_PATTERNS)) {
      mapping.name = header
    } else if (!mapping.position && findMatch(header, POSITION_PATTERNS)) {
      mapping.position = header
    } else if (!mapping.status && findMatch(header, STATUS_PATTERNS)) {
      mapping.status = header
    } else if (!mapping.appliedDate && findMatch(header, DATE_PATTERNS)) {
      mapping.appliedDate = header
    }
  }

  return mapping
}

export function validateMapping(mapping: ColumnMapping): { valid: boolean; errors: string[] } {
  const errors: string[] = []

  if (!mapping.name) {
    errors.push('Name column is required')
  }
  if (!mapping.email) {
    errors.push('Email column is required')
  }
  if (!mapping.position) {
    errors.push('Position column is required')
  }

  return {
    valid: errors.length === 0,
    errors
  }
}

// Save mapping preferences to localStorage
export function saveMappingPreferences(mapping: ColumnMapping): void {
  try {
    localStorage.setItem('columnMappingPrefs', JSON.stringify(mapping))
  } catch {
    // localStorage might not be available
  }
}

// Load mapping preferences from localStorage
export function loadMappingPreferences(): ColumnMapping | null {
  try {
    const saved = localStorage.getItem('columnMappingPrefs')
    if (saved) {
      return JSON.parse(saved) as ColumnMapping
    }
  } catch {
    // localStorage might not be available
  }
  return null
}
