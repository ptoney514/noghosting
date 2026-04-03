'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { SurveyForm, SurveyData } from '@/components/survey/SurveyForm'

interface OrgInfo {
  name: string
  careersUrl?: string
}

export default function SurveyPage() {
  const params = useParams()
  const router = useRouter()
  const orgSlug = params.org as string

  const [orgInfo, setOrgInfo] = useState<OrgInfo | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isSubmitted, setIsSubmitted] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    // Get org info from slug
    async function loadOrgInfo() {
      try {
        const response = await fetch(`/api/survey/org?slug=${orgSlug}`)
        const data = await response.json()

        if (response.ok) {
          setOrgInfo(data)
        } else {
          // Default to using the slug as name
          setOrgInfo({
            name: orgSlug.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase())
          })
        }
      } catch {
        // Default to using the slug as name
        setOrgInfo({
          name: orgSlug.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase())
        })
      } finally {
        setIsLoading(false)
      }
    }

    loadOrgInfo()
  }, [orgSlug])

  const handleSubmit = async (data: SurveyData) => {
    try {
      const response = await fetch('/api/survey/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orgSlug,
          ...data
        })
      })

      if (!response.ok) {
        throw new Error('Failed to submit survey')
      }

      setIsSubmitted(true)
    } catch (err) {
      setError('Failed to submit survey. Please try again.')
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-coral border-t-transparent rounded-full" />
      </div>
    )
  }

  if (isSubmitted) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center">
        <div className="w-16 h-16 bg-green/10 rounded-full flex items-center justify-center mx-auto mb-6">
          <svg className="w-8 h-8 text-green" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <h1 className="text-2xl font-bold text-navy dark:text-gray-100 mb-2">Thank You!</h1>
        <p className="text-gray-600 dark:text-gray-300 mb-8">
          Your anonymous feedback has been submitted. It will help {orgInfo?.name || 'this company'} improve
          their hiring process for future candidates.
        </p>

        {orgInfo?.careersUrl && (
          <Card className="bg-gray-50 dark:bg-gray-800 mb-6">
            <p className="text-sm text-gray-700 dark:text-gray-300 mb-3">
              Interested in future opportunities?
            </p>
            <Button
              variant="outline"
              size="sm"
              onClick={() => window.open(orgInfo.careersUrl, '_blank')}
            >
              View Careers Page
            </Button>
          </Card>
        )}

        <Button variant="ghost" onClick={() => router.push('/')}>
          Return to NoGhosting
        </Button>
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-navy dark:text-gray-100 mb-2">Anonymous Survey</h1>
        <p className="text-gray-600 dark:text-gray-300">
          Help {orgInfo?.name || 'this company'} improve their hiring process.
          Your responses are completely anonymous.
        </p>
      </div>

      {error && (
        <Card className="bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800 mb-6">
          <p className="text-red-600 dark:text-red-400">{error}</p>
        </Card>
      )}

      <SurveyForm orgName={orgInfo?.name} onSubmit={handleSubmit} />
    </div>
  )
}
