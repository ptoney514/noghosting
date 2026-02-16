import * as XLSX from 'xlsx'
import { groupRowsIntoRequisitions, type ParseResult } from './csv-parser'

/**
 * Parse an Oracle Recruiting Cloud XLSX file (as ArrayBuffer) into
 * grouped requisitions with their candidates.
 *
 * Uses the shared groupRowsIntoRequisitions logic from csv-parser.
 */
export function parseOracleXLSX(buffer: ArrayBuffer): ParseResult {
  const workbook = XLSX.read(buffer, { type: 'array' })

  const sheetName = workbook.SheetNames[0]
  if (!sheetName) {
    return {
      requisitions: [],
      totalCandidates: 0,
      filteredOut: 0,
      errors: ['XLSX file contains no sheets'],
    }
  }

  const sheet = workbook.Sheets[sheetName]

  // Convert sheet to array of objects with raw values (no date parsing —
  // we handle Excel serial dates in groupRowsIntoRequisitions)
  const rows = XLSX.utils.sheet_to_json<Record<string, string>>(sheet, {
    raw: false,       // Return formatted strings, not raw numbers
    defval: '',       // Default empty cells to ''
  })

  // Trim all header names and values
  const cleaned = rows.map((row) => {
    const out: Record<string, string> = {}
    for (const [key, value] of Object.entries(row)) {
      out[key.trim()] = typeof value === 'string' ? value.trim() : String(value ?? '').trim()
    }
    return out
  })

  return groupRowsIntoRequisitions(cleaned)
}
