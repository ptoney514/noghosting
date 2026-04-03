'use client'

import { useCallback, useState } from 'react'
import Link from 'next/link'

interface UploadResult {
  requisitionsCreated: number
  requisitionsUpdated: number
  candidatesCreated: number
  candidatesUpdated: number
  filteredOut: number
  warnings?: string[]
}

export default function UploadPage() {
  const [isDragOver, setIsDragOver] = useState(false)
  const [isUploading, setIsUploading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [result, setResult] = useState<UploadResult | null>(null)
  const [fileName, setFileName] = useState<string | null>(null)

  const uploadFile = useCallback(async (file: File) => {
    if (!file.name.endsWith('.csv') && !file.name.endsWith('.xlsx')) {
      setError('Please upload a CSV or XLSX file exported from Oracle Recruiting Cloud.')
      return
    }

    setError(null)
    setIsUploading(true)
    setFileName(file.name)

    try {
      const formData = new FormData()
      formData.append('file', file)

      const res = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      })

      const data = await res.json()

      if (!res.ok) {
        setError(data.error || 'Upload failed')
        setIsUploading(false)
        return
      }

      setResult(data)
    } catch {
      setError('Network error. Please try again.')
    } finally {
      setIsUploading(false)
    }
  }, [])

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragOver(true)
  }, [])

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragOver(false)
  }, [])

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault()
      setIsDragOver(false)
      const file = e.dataTransfer.files[0]
      if (file) uploadFile(file)
    },
    [uploadFile]
  )

  const handleFileInput = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0]
      if (file) uploadFile(file)
    },
    [uploadFile]
  )

  const handleReset = () => {
    setResult(null)
    setError(null)
    setFileName(null)
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-16">
      <div className="mb-8 text-center">
        <h1 className="text-3xl font-bold text-navy dark:text-gray-100 mb-2 font-serif">
          Import Candidates
        </h1>
        <p className="text-navy-500 dark:text-gray-400">
          Upload your Oracle Recruiting Cloud export (CSV or XLSX) to get started.
        </p>
      </div>

      <div className="bg-white dark:bg-gray-900 rounded-xl shadow-sm border border-gray-100 dark:border-gray-800 p-8">
        {result ? (
          /* ── Success Summary ── */
          <div className="text-center">
            <div className="w-16 h-16 bg-green-50 dark:bg-green-900/20 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg
                className="w-8 h-8 text-green"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M5 13l4 4L19 7"
                />
              </svg>
            </div>

            <h2 className="text-xl font-semibold text-navy dark:text-gray-100 mb-1">
              Import Complete
            </h2>
            <p className="text-navy-500 dark:text-gray-400 text-sm mb-6">{fileName}</p>

            <div className="grid grid-cols-2 gap-4 mb-6">
              <div className="bg-navy-50 dark:bg-gray-800 rounded-lg p-4">
                <p className="text-2xl font-bold text-navy dark:text-gray-100 font-mono">
                  {result.requisitionsCreated + result.requisitionsUpdated}
                </p>
                <p className="text-xs text-navy-500 dark:text-gray-400 mt-1">
                  Requisitions ({result.requisitionsCreated} new, {result.requisitionsUpdated} updated)
                </p>
              </div>
              <div className="bg-navy-50 dark:bg-gray-800 rounded-lg p-4">
                <p className="text-2xl font-bold text-navy dark:text-gray-100 font-mono">
                  {result.candidatesCreated + result.candidatesUpdated}
                </p>
                <p className="text-xs text-navy-500 dark:text-gray-400 mt-1">
                  Candidates ({result.candidatesCreated} new, {result.candidatesUpdated} updated)
                </p>
              </div>
            </div>
            {result.filteredOut > 0 && (
              <p className="text-sm text-navy-500 dark:text-gray-400 mb-4">
                {result.filteredOut} rows filtered out (active, merged, or filled reqs)
              </p>
            )}

            {result.warnings && result.warnings.length > 0 && (
              <div className="bg-amber-50 dark:bg-amber-900/20 text-amber-800 dark:text-amber-300 text-sm rounded-lg p-4 mb-6 text-left">
                <p className="font-medium mb-1">
                  {result.warnings.length} warning(s)
                </p>
                <ul className="list-disc list-inside text-xs space-y-0.5">
                  {result.warnings.slice(0, 5).map((w, i) => (
                    <li key={i}>{w}</li>
                  ))}
                  {result.warnings.length > 5 && (
                    <li>...and {result.warnings.length - 5} more</li>
                  )}
                </ul>
              </div>
            )}

            <div className="flex gap-3 justify-center">
              <button
                onClick={handleReset}
                className="px-6 py-3 text-navy dark:text-gray-300 border-2 border-navy dark:border-gray-500 rounded-lg font-medium hover:bg-navy hover:text-white dark:hover:bg-gray-700 transition-colors"
              >
                Upload Another
              </button>
              <Link
                href="/dashboard"
                className="px-6 py-3 bg-brand text-white rounded-lg font-medium hover:bg-brand-600 transition-colors inline-flex items-center"
              >
                View Dashboard
                <svg
                  className="w-4 h-4 ml-2"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M13 7l5 5m0 0l-5 5m5-5H6"
                  />
                </svg>
              </Link>
            </div>
          </div>
        ) : (
          /* ── Drop Zone ── */
          <div>
            <div
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              className={`
                relative border-2 border-dashed rounded-xl p-12
                transition-colors cursor-pointer text-center
                ${
                  isDragOver
                    ? 'border-brand bg-brand-50 dark:bg-brand-900/20'
                    : 'border-gray-200 dark:border-gray-700 hover:border-brand-300'
                }
                ${error ? 'border-red-300 bg-red-50 dark:bg-red-900/20' : ''}
              `}
            >
              <input
                type="file"
                accept=".csv,.xlsx"
                onChange={handleFileInput}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                disabled={isUploading}
              />

              {isUploading ? (
                <>
                  <div className="animate-spin w-12 h-12 border-4 border-brand border-t-transparent rounded-full mx-auto mb-4" />
                  <p className="text-navy dark:text-gray-100 font-medium">Uploading {fileName}...</p>
                  <p className="text-sm text-navy-500 dark:text-gray-400 mt-1">
                    Parsing and importing candidates
                  </p>
                </>
              ) : (
                <>
                  <svg
                    className="w-12 h-12 text-navy-300 dark:text-gray-600 mx-auto mb-4"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={1.5}
                      d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
                    />
                  </svg>
                  <p className="text-navy dark:text-gray-100">
                    <span className="font-medium text-brand">
                      Drag &amp; drop your file here
                    </span>
                  </p>
                  <p className="text-sm text-navy-500 dark:text-gray-400 mt-1">
                    or click to browse &middot; CSV or XLSX &middot; Oracle Recruiting Cloud export
                  </p>
                </>
              )}
            </div>

            {error && (
              <div className="mt-4 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 px-4 py-3 rounded-lg text-sm">
                {error}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
