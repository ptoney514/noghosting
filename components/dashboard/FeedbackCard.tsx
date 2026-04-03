'use client'

import { useState } from 'react'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Textarea } from '@/components/ui/Textarea'
import { Badge } from '@/components/ui/Badge'
import { FeedbackRequest, FEEDBACK_QUESTIONS } from '@/types/feedback'

interface FeedbackCardProps {
  request: FeedbackRequest
  onRespond: (requestId: string, response: string) => Promise<void>
}

export function FeedbackCard({ request, onRespond }: FeedbackCardProps) {
  const [response, setResponse] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isExpanded, setIsExpanded] = useState(false)

  const handleSubmit = async () => {
    if (!response.trim()) return

    setIsSubmitting(true)
    try {
      await onRespond(request.id, response)
    } finally {
      setIsSubmitting(false)
    }
  }

  const isResponded = request.status === 'responded'

  return (
    <Card className={isResponded ? 'opacity-60' : ''}>
      <div className="flex items-start justify-between mb-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <h3 className="font-semibold text-navy dark:text-gray-100">{request.candidateName}</h3>
            <Badge variant={isResponded ? 'success' : 'warning'}>
              {isResponded ? 'Responded' : 'Pending'}
            </Badge>
          </div>
          <p className="text-sm text-gray-500 dark:text-gray-400">{request.candidateEmail}</p>
          {request.position && (
            <p className="text-sm text-gray-400 dark:text-gray-500">{request.position}</p>
          )}
        </div>
        <p className="text-xs text-gray-400 dark:text-gray-500">
          {new Date(request.createdAt).toLocaleDateString()}
        </p>
      </div>

      {/* Question */}
      <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4 mb-4">
        <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">Question</p>
        <p className="text-navy dark:text-gray-100">
          {request.questionType === 'something_else' && request.questionText
            ? request.questionText
            : FEEDBACK_QUESTIONS[request.questionType]}
        </p>
      </div>

      {/* Context */}
      {request.context && (
        <div className="mb-4">
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="text-sm text-coral hover:underline"
          >
            {isExpanded ? 'Hide context' : 'Show context'}
          </button>
          {isExpanded && (
            <p className="text-sm text-gray-600 dark:text-gray-300 mt-2 bg-gray-50 dark:bg-gray-800 rounded p-3">
              {request.context}
            </p>
          )}
        </div>
      )}

      {/* Response Area */}
      {!isResponded && (
        <div className="space-y-3">
          <Textarea
            value={response}
            onChange={(e) => setResponse(e.target.value)}
            placeholder="Write your response to the candidate..."
            rows={4}
          />
          <div className="flex justify-end">
            <Button
              onClick={handleSubmit}
              disabled={!response.trim()}
              loading={isSubmitting}
              size="sm"
            >
              Send Response
            </Button>
          </div>
        </div>
      )}

      {isResponded && request.respondedAt && (
        <p className="text-xs text-gray-400 dark:text-gray-500">
          Responded on {new Date(request.respondedAt).toLocaleDateString()}
        </p>
      )}
    </Card>
  )
}
