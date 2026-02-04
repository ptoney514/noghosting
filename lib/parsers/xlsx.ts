import * as XLSX from 'xlsx'
import { ParsedData } from '@/types/candidate'

export function parseXLSX(file: File): Promise<ParsedData> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()

    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target?.result as ArrayBuffer)
        const workbook = XLSX.read(data, { type: 'array' })

        // Get the first sheet
        const firstSheetName = workbook.SheetNames[0]
        if (!firstSheetName) {
          reject(new Error('The Excel file appears to be empty'))
          return
        }

        const worksheet = workbook.Sheets[firstSheetName]

        // Convert to JSON with headers (header: 1 returns array of arrays)
        const jsonData = XLSX.utils.sheet_to_json(worksheet, {
          header: 1,
          defval: ''
        }) as unknown[][]

        if (jsonData.length < 2) {
          reject(new Error('The Excel file needs at least a header row and one data row'))
          return
        }

        // First row is headers
        const headers = (jsonData[0] as unknown[]).map(h => String(h || '').trim())

        // Rest are data rows
        const rows = jsonData.slice(1).map(row => {
          const obj: Record<string, string> = {}
          headers.forEach((header, index) => {
            obj[header] = String((row as unknown[])[index] || '').trim()
          })
          return obj
        })

        // Filter out completely empty rows
        const validRows = rows.filter(row => {
          return Object.values(row).some(value => value && value.trim() !== '')
        })

        resolve({
          headers,
          rows: validRows
        })
      } catch (error) {
        reject(new Error(`Failed to parse Excel file: ${error instanceof Error ? error.message : 'Unknown error'}`))
      }
    }

    reader.onerror = () => {
      reject(new Error('Failed to read file'))
    }

    reader.readAsArrayBuffer(file)
  })
}
