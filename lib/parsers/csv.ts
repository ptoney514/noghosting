import Papa from 'papaparse'
import { ParsedData } from '@/types/candidate'

export function parseCSV(file: File): Promise<ParsedData> {
  return new Promise((resolve, reject) => {
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      transformHeader: (header) => header.trim(),
      complete: (results) => {
        if (results.errors.length > 0) {
          const criticalErrors = results.errors.filter(e => e.type === 'Quotes')
          if (criticalErrors.length > 0) {
            reject(new Error(`CSV parsing error: ${criticalErrors[0].message}`))
            return
          }
        }

        const headers = results.meta.fields || []
        const rows = results.data as Record<string, string>[]

        // Filter out rows that are completely empty
        const validRows = rows.filter(row => {
          return Object.values(row).some(value => value && value.trim() !== '')
        })

        resolve({
          headers,
          rows: validRows
        })
      },
      error: (error) => {
        reject(new Error(`Failed to parse CSV: ${error.message}`))
      }
    })
  })
}
