'use client'

import { useCallback, useState } from 'react'
import { Button } from '@/components/ui/Button'

interface DropZoneProps {
  onFileSelect: (file: File) => void
  isLoading?: boolean
  error?: string | null
  accept?: string
}

export function DropZone({
  onFileSelect,
  isLoading = false,
  error = null,
  accept = '.csv,.xlsx,.xls'
}: DropZoneProps) {
  const [isDragOver, setIsDragOver] = useState(false)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragOver(true)
  }, [])

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragOver(false)
  }, [])

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragOver(false)

    const file = e.dataTransfer.files[0]
    if (file) {
      setSelectedFile(file)
      onFileSelect(file)
    }
  }, [onFileSelect])

  const handleFileInput = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setSelectedFile(file)
      onFileSelect(file)
    }
  }, [onFileSelect])

  return (
    <div className="space-y-4">
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`
          relative border-2 border-dashed rounded-xl p-12
          transition-colors cursor-pointer
          ${isDragOver
            ? 'border-coral bg-coral/5 dark:bg-coral/10'
            : 'border-gray-200 dark:border-gray-700 hover:border-gray-300'
          }
          ${error ? 'border-red-300 bg-red-50 dark:bg-red-900/20' : ''}
        `}
      >
        <input
          type="file"
          accept={accept}
          onChange={handleFileInput}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
          disabled={isLoading}
        />

        <div className="text-center">
          {isLoading ? (
            <>
              <div className="animate-spin w-12 h-12 border-4 border-coral border-t-transparent rounded-full mx-auto mb-4" />
              <p className="text-gray-600 dark:text-gray-300">Parsing file...</p>
            </>
          ) : selectedFile && !error ? (
            <>
              <svg
                className="w-12 h-12 text-green mx-auto mb-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
              <p className="text-gray-800 dark:text-gray-200 font-medium">{selectedFile.name}</p>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                {(selectedFile.size / 1024).toFixed(1)} KB
              </p>
            </>
          ) : (
            <>
              <svg
                className="w-12 h-12 text-gray-400 dark:text-gray-500 mx-auto mb-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
                />
              </svg>
              <p className="text-gray-600 dark:text-gray-300">
                <span className="font-medium text-coral">Click to upload</span>
                {' '}or drag and drop
              </p>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                CSV or Excel files (exported from your ATS)
              </p>
            </>
          )}
        </div>
      </div>

      {error && (
        <div className="bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 px-4 py-3 rounded-lg text-sm">
          {error}
        </div>
      )}
    </div>
  )
}
