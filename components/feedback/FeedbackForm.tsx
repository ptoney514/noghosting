'use client'

import { useState } from 'react'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Textarea } from '@/components/ui/Textarea'
import { FeedbackQuestionType, FEEDBACK_QUESTIONS } from '@/types/feedback'

interface FeedbackFormProps {
  orgName?: string
  position?: string
  onSubmit: (questionType: FeedbackQuestionType, customQuestion?: string) => Promise<void>
}

const questionTypes: { type: FeedbackQuestionType; icon: string }[] = [
  { type: 'understand_role', icon: '🎯' },
  { type: 'materials_feedback', icon: '📄' },
  { type: 'other_opportunities', icon: '🚀' },
  { type: 'something_else', icon: '💬' },
]

export function FeedbackForm({ orgName, position, onSubmit }: FeedbackFormProps) {
  const [selectedType, setSelectedType] = useState<FeedbackQuestionType | null>(null)
  const [customQuestion, setCustomQuestion] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleSubmit = async () => {
    if (!selectedType) return

    setIsSubmitting(true)
    try {
      await onSubmit(
        selectedType,
        selectedType === 'something_else' ? customQuestion : undefined
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="space-y-6">
      {orgName && (
        <div className="text-center mb-8">
          <p className="text-gray-600 dark:text-gray-300">
            Thank you for your interest in {position ? `the ${position} role at ` : ''}{orgName}.
            If you have any questions, please select one below and we&apos;ll do our best to respond within 5 business days.
          </p>
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        {questionTypes.map(({ type, icon }) => (
          <Card
            key={type}
            className={`cursor-pointer transition-all ${
              selectedType === type
                ? 'ring-2 ring-coral bg-coral/5 dark:bg-coral/10'
                : 'hover:bg-gray-50 dark:hover:bg-gray-800'
            }`}
            onClick={() => setSelectedType(type)}
          >
            <div className="flex items-start gap-3">
              <span className="text-2xl">{icon}</span>
              <div>
                <p className="font-medium text-navy dark:text-gray-100">
                  {FEEDBACK_QUESTIONS[type]}
                </p>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {selectedType === 'something_else' && (
        <Textarea
          label="Your question"
          value={customQuestion}
          onChange={(e) => setCustomQuestion(e.target.value)}
          placeholder="What would you like to ask?"
          rows={4}
        />
      )}

      <div className="flex justify-end">
        <Button
          onClick={handleSubmit}
          disabled={!selectedType || (selectedType === 'something_else' && !customQuestion.trim())}
          loading={isSubmitting}
        >
          Submit Request
        </Button>
      </div>
    </div>
  )
}
