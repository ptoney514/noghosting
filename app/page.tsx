'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { DropZone } from '@/components/upload/DropZone'
import { parseCSV } from '@/lib/parsers/csv'
import { parseXLSX } from '@/lib/parsers/xlsx'
import { ParsedData } from '@/types/candidate'

export default function HomePage() {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleFileSelect = async (file: File) => {
    setIsLoading(true)
    setError(null)

    try {
      let parsedData: ParsedData

      if (file.name.endsWith('.csv')) {
        parsedData = await parseCSV(file)
      } else if (file.name.endsWith('.xlsx') || file.name.endsWith('.xls')) {
        parsedData = await parseXLSX(file)
      } else {
        throw new Error('Unsupported file format. Please upload a CSV or Excel file.')
      }

      if (parsedData.rows.length === 0) {
        throw new Error('The file appears to be empty.')
      }

      // Store parsed data in sessionStorage for the next step
      sessionStorage.setItem('uploadedData', JSON.stringify(parsedData))
      sessionStorage.setItem('uploadedFileName', file.name)

      router.push('/upload')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to parse file')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-[calc(100vh-73px)] bg-gradient-to-b from-gray-50 to-white dark:from-gray-950 dark:to-gray-900">
      <div className="max-w-4xl mx-auto px-4 py-16">
        {/* Hero Section */}
        <div className="text-center mb-12">
          <h1 className="font-serif text-4xl md:text-5xl font-bold text-navy dark:text-gray-100 mb-4 tracking-tight leading-tight">
            End the Silence.
            <br />
            <span className="text-coral">Start the Closure.</span>
          </h1>
          <p className="text-lg text-gray-500 dark:text-gray-400 max-w-2xl mx-auto leading-relaxed">
            Every rejected candidate deserves a response. Upload your candidate list,
            and we&apos;ll help you send thoughtful, personalized rejection emails in minutes.
          </p>
        </div>

        {/* Upload Card */}
        <Card className="max-w-2xl mx-auto mb-12">
          <div className="text-center mb-6">
            <h2 className="font-serif text-2xl font-bold text-navy dark:text-gray-100 mb-2 tracking-tight">
              Upload Your Candidate List
            </h2>
            <p className="text-gray-500 dark:text-gray-400">
              Export from your ATS and drop the CSV or Excel file below
            </p>
          </div>

          <DropZone
            onFileSelect={handleFileSelect}
            isLoading={isLoading}
            error={error}
          />
        </Card>

        {/* Features */}
        <div className="grid md:grid-cols-3 gap-6 max-w-4xl mx-auto">
          <FeatureCard
            icon={
              <svg className="w-8 h-8 text-coral" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
              </svg>
            }
            title="AI-Powered Personalization"
            description="Each email is tailored to the candidate's stage and your relationship with them."
          />
          <FeatureCard
            icon={
              <svg className="w-8 h-8 text-coral" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
            }
            title="Privacy First"
            description="Candidate data stays in your browser. We never store PII for free tier users."
          />
          <FeatureCard
            icon={
              <svg className="w-8 h-8 text-coral" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
              </svg>
            }
            title="Enable Feedback"
            description="Give candidates a voice with optional feedback requests and anonymous surveys."
          />
        </div>

        {/* How It Works */}
        <div className="mt-16 text-center">
          <h2 className="font-serif text-2xl font-bold text-navy dark:text-gray-100 mb-8 tracking-tight">How It Works</h2>
          <div className="flex flex-col md:flex-row items-center justify-center gap-4 md:gap-8">
            <Step number={1} title="Upload" description="Drop your ATS export" />
            <Arrow />
            <Step number={2} title="Map Columns" description="Match fields automatically" />
            <Arrow />
            <Step number={3} title="Review" description="Preview AI-generated emails" />
            <Arrow />
            <Step number={4} title="Send" description="One click to send all" />
          </div>
        </div>
      </div>
    </div>
  )
}

function FeatureCard({
  icon,
  title,
  description
}: {
  icon: React.ReactNode
  title: string
  description: string
}) {
  return (
    <Card className="text-center">
      <div className="flex justify-center mb-4">{icon}</div>
      <h3 className="font-serif font-bold text-navy dark:text-gray-100 mb-2">{title}</h3>
      <p className="text-sm text-gray-500 dark:text-gray-400 leading-relaxed">{description}</p>
    </Card>
  )
}

function Step({
  number,
  title,
  description
}: {
  number: number
  title: string
  description: string
}) {
  return (
    <div className="flex flex-col items-center">
      <div className="w-12 h-12 rounded-full bg-coral text-white flex items-center justify-center text-xl font-bold mb-2">
        {number}
      </div>
      <h4 className="font-serif font-bold text-navy dark:text-gray-100">{title}</h4>
      <p className="text-sm text-gray-500 dark:text-gray-400">{description}</p>
    </div>
  )
}

function Arrow() {
  return (
    <svg
      className="w-8 h-8 text-gray-300 dark:text-gray-600 hidden md:block"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
    >
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
    </svg>
  )
}
