'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Card, CardHeader } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Select } from '@/components/ui/Select'
import { ColumnMapping, ParsedData } from '@/types/candidate'
import {
  detectColumnMapping,
  validateMapping,
  saveMappingPreferences
} from '@/lib/parsers/columnDetection'

export default function UploadPage() {
  const router = useRouter()
  const [parsedData, setParsedData] = useState<ParsedData | null>(null)
  const [fileName, setFileName] = useState<string>('')
  const [mapping, setMapping] = useState<ColumnMapping>({
    name: null,
    email: null,
    position: null,
    status: null,
    appliedDate: null
  })
  const [errors, setErrors] = useState<string[]>([])

  useEffect(() => {
    // Load data from sessionStorage
    const data = sessionStorage.getItem('uploadedData')
    const name = sessionStorage.getItem('uploadedFileName')

    if (!data) {
      router.push('/')
      return
    }

    const parsed = JSON.parse(data) as ParsedData
    setParsedData(parsed)
    setFileName(name || 'Unknown file')

    // Auto-detect column mapping
    const detected = detectColumnMapping(parsed.headers)
    setMapping(detected)
  }, [router])

  const handleMappingChange = (field: keyof ColumnMapping, value: string) => {
    setMapping(prev => ({
      ...prev,
      [field]: value || null
    }))
    setErrors([])
  }

  const handleContinue = () => {
    const validation = validateMapping(mapping)
    if (!validation.valid) {
      setErrors(validation.errors)
      return
    }

    // Save mapping preferences
    saveMappingPreferences(mapping)

    // Store mapping in sessionStorage
    sessionStorage.setItem('columnMapping', JSON.stringify(mapping))

    router.push('/review')
  }

  if (!parsedData) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="animate-spin w-8 h-8 border-4 border-coral border-t-transparent rounded-full" />
      </div>
    )
  }

  const columnOptions = [
    { value: '', label: 'Select column...' },
    ...parsedData.headers.map(h => ({ value: h, label: h }))
  ]

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-navy mb-2">Map Your Columns</h1>
        <p className="text-gray-600">
          We&apos;ve detected your columns automatically. Please confirm or adjust the mapping below.
        </p>
      </div>

      {/* File Info */}
      <Card className="mb-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-green/10 rounded-lg flex items-center justify-center">
              <svg
                className="w-6 h-6 text-green"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                />
              </svg>
            </div>
            <div>
              <p className="font-medium text-navy">{fileName}</p>
              <p className="text-sm text-gray-500">
                {parsedData.rows.length} candidates found
              </p>
            </div>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => router.push('/')}
          >
            Change file
          </Button>
        </div>
      </Card>

      {/* Column Mapping */}
      <Card className="mb-6">
        <CardHeader
          title="Column Mapping"
          description="Match your file columns to the required fields"
        />

        <div className="grid gap-6 md:grid-cols-2">
          <Select
            label="Candidate Name *"
            options={columnOptions}
            value={mapping.name || ''}
            onChange={(e) => handleMappingChange('name', e.target.value)}
            placeholder="Select column..."
          />
          <Select
            label="Email Address *"
            options={columnOptions}
            value={mapping.email || ''}
            onChange={(e) => handleMappingChange('email', e.target.value)}
            placeholder="Select column..."
          />
          <Select
            label="Position / Job Title *"
            options={columnOptions}
            value={mapping.position || ''}
            onChange={(e) => handleMappingChange('position', e.target.value)}
            placeholder="Select column..."
          />
          <Select
            label="Status / Stage (optional)"
            options={columnOptions}
            value={mapping.status || ''}
            onChange={(e) => handleMappingChange('status', e.target.value)}
            placeholder="Select column..."
          />
          <Select
            label="Application Date (optional)"
            options={columnOptions}
            value={mapping.appliedDate || ''}
            onChange={(e) => handleMappingChange('appliedDate', e.target.value)}
            placeholder="Select column..."
          />
        </div>

        {errors.length > 0 && (
          <div className="mt-4 p-4 bg-red-50 rounded-lg">
            <p className="text-red-600 font-medium mb-2">Please fix the following:</p>
            <ul className="list-disc list-inside text-red-600 text-sm">
              {errors.map((error, i) => (
                <li key={i}>{error}</li>
              ))}
            </ul>
          </div>
        )}
      </Card>

      {/* Preview */}
      <Card className="mb-6">
        <CardHeader
          title="Preview"
          description="First 5 rows of your data with current mapping"
        />

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-200">
                <th className="text-left py-3 px-4 font-medium text-gray-500">Name</th>
                <th className="text-left py-3 px-4 font-medium text-gray-500">Email</th>
                <th className="text-left py-3 px-4 font-medium text-gray-500">Position</th>
                <th className="text-left py-3 px-4 font-medium text-gray-500">Status</th>
              </tr>
            </thead>
            <tbody>
              {parsedData.rows.slice(0, 5).map((row, i) => (
                <tr key={i} className="border-b border-gray-100">
                  <td className="py-3 px-4 text-navy">
                    {mapping.name ? row[mapping.name] || '-' : '-'}
                  </td>
                  <td className="py-3 px-4 text-gray-600">
                    {mapping.email ? row[mapping.email] || '-' : '-'}
                  </td>
                  <td className="py-3 px-4 text-gray-600">
                    {mapping.position ? row[mapping.position] || '-' : '-'}
                  </td>
                  <td className="py-3 px-4 text-gray-600">
                    {mapping.status ? row[mapping.status] || '-' : '-'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Actions */}
      <div className="flex justify-between items-center">
        <Button variant="ghost" onClick={() => router.push('/')}>
          Back
        </Button>
        <Button onClick={handleContinue}>
          Continue to Review
        </Button>
      </div>
    </div>
  )
}
