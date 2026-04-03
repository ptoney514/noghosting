'use client'

import { useState } from 'react'
import { GeneratedEmail, EmailStatus } from '@/types/email'
import { StageBadge } from '@/components/review/StageBadge'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'

interface EmailCardProps {
  email: GeneratedEmail
  onApprove: (emailId: string) => void
  onSkip: (emailId: string) => void
  onEdit: (emailId: string, body: string) => void
  onRegenerate: (emailId: string) => void
}

const statusLabels: Record<EmailStatus, { label: string; variant: 'default' | 'success' | 'warning' }> = {
  pending: { label: 'Pending', variant: 'default' },
  approved: { label: 'Approved', variant: 'success' },
  edited: { label: 'Edited', variant: 'success' },
  skipped: { label: 'Skipped', variant: 'warning' },
  sent: { label: 'Sent', variant: 'success' },
  failed: { label: 'Failed', variant: 'warning' }
}

export function EmailCard({
  email,
  onApprove,
  onSkip,
  onEdit,
  onRegenerate
}: EmailCardProps) {
  const [isEditing, setIsEditing] = useState(false)
  const [editedBody, setEditedBody] = useState(email.editedBody || email.body)
  const [isExpanded, setIsExpanded] = useState(false)

  const handleSaveEdit = () => {
    onEdit(email.id, editedBody)
    setIsEditing(false)
  }

  const handleCancelEdit = () => {
    setEditedBody(email.editedBody || email.body)
    setIsEditing(false)
  }

  const statusInfo = statusLabels[email.status]
  const displayBody = email.editedBody || email.body
  const isApprovedOrEdited = email.status === 'approved' || email.status === 'edited'

  return (
    <Card className={`transition-all ${isApprovedOrEdited ? 'ring-2 ring-green' : ''}`}>
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap mb-1">
            <h3 className="font-semibold text-navy dark:text-gray-100 truncate">{email.candidateName}</h3>
            <StageBadge stage={email.stage} />
            <Badge variant={statusInfo.variant}>{statusInfo.label}</Badge>
          </div>
          <p className="text-sm text-gray-500 dark:text-gray-400 truncate">{email.candidateEmail}</p>
          <p className="text-sm text-gray-400 dark:text-gray-500">{email.position}</p>
        </div>
      </div>

      {/* Subject */}
      <div className="bg-gray-50 dark:bg-gray-800 rounded-lg px-4 py-2 mb-4">
        <p className="text-sm text-gray-500 dark:text-gray-400">Subject</p>
        <p className="font-medium text-navy dark:text-gray-100">{email.subject}</p>
      </div>

      {/* Body */}
      <div className="mb-4">
        {isEditing ? (
          <textarea
            value={editedBody}
            onChange={(e) => setEditedBody(e.target.value)}
            className="w-full px-4 py-3 border border-gray-200 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100 rounded-lg focus:outline-none focus:ring-2 focus:ring-coral min-h-[200px] text-sm"
            rows={10}
          />
        ) : (
          <div
            className={`text-sm text-gray-700 dark:text-gray-300 whitespace-pre-wrap ${
              !isExpanded && displayBody.length > 300 ? 'line-clamp-6' : ''
            }`}
          >
            {displayBody}
          </div>
        )}

        {!isEditing && displayBody.length > 300 && (
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="text-coral text-sm mt-2 hover:underline"
          >
            {isExpanded ? 'Show less' : 'Show more'}
          </button>
        )}
      </div>

      {/* Links Preview */}
      {(email.feedbackLink || email.surveyLink) && (
        <div className="flex gap-2 mb-4 text-xs text-gray-500 dark:text-gray-400">
          {email.feedbackLink && (
            <span className="bg-gray-100 dark:bg-gray-800 px-2 py-1 rounded">Feedback link included</span>
          )}
          {email.surveyLink && (
            <span className="bg-gray-100 dark:bg-gray-800 px-2 py-1 rounded">Survey link included</span>
          )}
        </div>
      )}

      {/* Actions */}
      <div className="flex gap-2 flex-wrap">
        {isEditing ? (
          <>
            <Button size="sm" onClick={handleSaveEdit}>
              Save
            </Button>
            <Button size="sm" variant="ghost" onClick={handleCancelEdit}>
              Cancel
            </Button>
          </>
        ) : email.status === 'skipped' ? (
          <Button size="sm" variant="ghost" onClick={() => onApprove(email.id)}>
            Restore
          </Button>
        ) : (
          <>
            {!isApprovedOrEdited && (
              <Button size="sm" onClick={() => onApprove(email.id)}>
                Approve
              </Button>
            )}
            <Button size="sm" variant="ghost" onClick={() => setIsEditing(true)}>
              Edit
            </Button>
            <Button size="sm" variant="ghost" onClick={() => onRegenerate(email.id)}>
              Regenerate
            </Button>
            {!isApprovedOrEdited && (
              <Button size="sm" variant="ghost" onClick={() => onSkip(email.id)}>
                Skip
              </Button>
            )}
          </>
        )}
      </div>
    </Card>
  )
}
