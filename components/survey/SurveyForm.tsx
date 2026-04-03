'use client'

import { useState } from 'react'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Textarea } from '@/components/ui/Textarea'
import { StarRating } from '@/components/ui/StarRating'

interface SurveyFormProps {
  orgName?: string
  onSubmit: (data: SurveyData) => Promise<void>
}

export interface SurveyData {
  experienceRating: number
  communicationRating: number
  informedStatus: 'yes' | 'somewhat' | 'no'
  comments?: string
}

export function SurveyForm({ orgName, onSubmit }: SurveyFormProps) {
  const [experienceRating, setExperienceRating] = useState(0)
  const [communicationRating, setCommunicationRating] = useState(0)
  const [informedStatus, setInformedStatus] = useState<'yes' | 'somewhat' | 'no' | null>(null)
  const [comments, setComments] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const canSubmit = experienceRating > 0 && communicationRating > 0 && informedStatus !== null

  const handleSubmit = async () => {
    if (!canSubmit) return

    setIsSubmitting(true)
    try {
      await onSubmit({
        experienceRating,
        communicationRating,
        informedStatus: informedStatus!,
        comments: comments.trim() || undefined
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="space-y-8">
      {/* Question 1: Overall Experience */}
      <Card>
        <h3 className="font-semibold text-navy dark:text-gray-100 mb-4">
          1. How would you rate your overall experience as a candidate{orgName ? ` with ${orgName}` : ''}?
        </h3>
        <div className="flex items-center gap-4">
          <StarRating value={experienceRating} onChange={setExperienceRating} size="lg" />
          <span className="text-sm text-gray-500 dark:text-gray-400">
            {experienceRating === 0 ? 'Select a rating' :
             experienceRating === 1 ? 'Poor' :
             experienceRating === 2 ? 'Fair' :
             experienceRating === 3 ? 'Good' :
             experienceRating === 4 ? 'Very Good' : 'Excellent'}
          </span>
        </div>
      </Card>

      {/* Question 2: Kept Informed */}
      <Card>
        <h3 className="font-semibold text-navy dark:text-gray-100 mb-4">
          2. Did you feel kept informed throughout the hiring process?
        </h3>
        <div className="flex flex-wrap gap-3">
          {[
            { value: 'yes' as const, label: 'Yes, I always knew where I stood' },
            { value: 'somewhat' as const, label: 'Somewhat, but I had to follow up' },
            { value: 'no' as const, label: 'No, I was often left wondering' }
          ].map(option => (
            <button
              key={option.value}
              onClick={() => setInformedStatus(option.value)}
              className={`px-4 py-2 rounded-lg border-2 transition-all text-sm ${
                informedStatus === option.value
                  ? 'border-coral bg-coral/5 dark:bg-coral/10 text-coral'
                  : 'border-gray-200 dark:border-gray-700 hover:border-gray-300'
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>
      </Card>

      {/* Question 3: Communication Rating */}
      <Card>
        <h3 className="font-semibold text-navy dark:text-gray-100 mb-4">
          3. How would you rate the communication you received?
        </h3>
        <div className="flex items-center gap-4">
          <StarRating value={communicationRating} onChange={setCommunicationRating} size="lg" />
          <span className="text-sm text-gray-500 dark:text-gray-400">
            {communicationRating === 0 ? 'Select a rating' :
             communicationRating === 1 ? 'Poor' :
             communicationRating === 2 ? 'Fair' :
             communicationRating === 3 ? 'Good' :
             communicationRating === 4 ? 'Very Good' : 'Excellent'}
          </span>
        </div>
      </Card>

      {/* Question 4: Comments */}
      <Card>
        <h3 className="font-semibold text-navy dark:text-gray-100 mb-4">
          4. Any additional feedback? (Optional)
        </h3>
        <Textarea
          value={comments}
          onChange={(e) => setComments(e.target.value)}
          placeholder="Share your thoughts on how the hiring process could be improved..."
          rows={4}
        />
        <p className="text-xs text-gray-400 dark:text-gray-500 mt-2">
          Your feedback is completely anonymous. We don&apos;t track who you are.
        </p>
      </Card>

      <div className="flex justify-end">
        <Button
          onClick={handleSubmit}
          disabled={!canSubmit}
          loading={isSubmitting}
          size="lg"
        >
          Submit Anonymous Feedback
        </Button>
      </div>
    </div>
  )
}
