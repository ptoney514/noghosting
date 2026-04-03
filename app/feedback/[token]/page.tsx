'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { FeedbackForm } from '@/components/feedback/FeedbackForm'
import { FeedbackQuestionType } from '@/types/feedback'

interface FeedbackData {
  orgName: string
  position: string
  candidateName: string
  valid: boolean
  alreadySubmitted: boolean
}

export default function FeedbackPage() {
  const params = useParams()
  const router = useRouter()
  const token = params.token as string

  const [feedbackData, setFeedbackData] = useState<FeedbackData | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isSubmitted, setIsSubmitted] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    // Validate token and get feedback context
    async function validateToken() {
      try {
        const response = await fetch(`/api/feedback/validate?token=${token}`)
        const data = await response.json()

        if (!response.ok || !data.valid) {
          setError(data.error || 'Invalid or expired feedback link')
        } else {
          setFeedbackData(data)
          if (data.alreadySubmitted) {
            setIsSubmitted(true)
          }
        }
      } catch {
        setError('Failed to validate feedback link')
      } finally {
        setIsLoading(false)
      }
    }

    validateToken()
  }, [token])

  const handleSubmit = async (
    questionType: FeedbackQuestionType,
    customQuestion?: string
  ) => {
    try {
      const response = await fetch('/api/feedback/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          token,
          questionType,
          questionText: customQuestion
        })
      })

      if (!response.ok) {
        throw new Error('Failed to submit feedback request')
      }

      setIsSubmitted(true)
    } catch (err) {
      setError('Failed to submit your request. Please try again.')
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-coral border-t-transparent rounded-full" />
      </div>
    )
  }

  if (error) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center">
        <div className="w-16 h-16 bg-red-100 dark:bg-red-900/30 rounded-full flex items-center justify-center mx-auto mb-6">
          <svg className="w-8 h-8 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </div>
        <h1 className="text-2xl font-bold text-navy dark:text-gray-100 mb-2">Link Not Valid</h1>
        <p className="text-gray-600 dark:text-gray-300 mb-8">{error}</p>
        <Button variant="ghost" onClick={() => router.push('/')}>
          Return Home
        </Button>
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
        <h1 className="text-2xl font-bold text-navy dark:text-gray-100 mb-2">Request Submitted!</h1>
        <p className="text-gray-600 dark:text-gray-300 mb-4">
          Thank you for reaching out. The recruiting team at {feedbackData?.orgName} will
          aim to respond within 5 business days.
        </p>
        <p className="text-sm text-gray-500 dark:text-gray-400 mb-8">
          You&apos;ll receive their response at the email address on your application.
        </p>

        <Card className="bg-coral/5 dark:bg-coral/10 border-coral/20 mb-6">
          <p className="text-sm text-gray-700 dark:text-gray-300 mb-3">
            Would you like to share anonymous feedback about your interview experience?
            This helps companies improve their hiring process.
          </p>
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              // Navigate to survey with org context
              const orgSlug = feedbackData?.orgName?.toLowerCase().replace(/\s+/g, '-') || 'unknown'
              router.push(`/survey/${orgSlug}`)
            }}
          >
            Share Anonymous Feedback
          </Button>
        </Card>
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-navy dark:text-gray-100 mb-2">Request Feedback</h1>
        {feedbackData?.candidateName && (
          <p className="text-gray-500 dark:text-gray-400">Hi {feedbackData.candidateName.split(' ')[0]}!</p>
        )}
      </div>

      <Card>
        <FeedbackForm
          orgName={feedbackData?.orgName}
          position={feedbackData?.position}
          onSubmit={handleSubmit}
        />
      </Card>
    </div>
  )
}
