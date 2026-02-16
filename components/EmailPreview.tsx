'use client'

import { useState } from 'react'
import { Email, Candidate } from '@/db/schema'

interface EmailPreviewProps {
  email: Email
  candidate: Candidate
  onUpdate: (emailId: number, subject: string, body: string) => void
  onApprove: (emailId: number) => void
  approved: boolean
}

export function EmailPreview({
  email,
  candidate,
  onUpdate,
  onApprove,
  approved,
}: EmailPreviewProps) {
  const [editing, setEditing] = useState(false)
  const [subject, setSubject] = useState(email.subject)
  const [body, setBody] = useState(email.body)

  function handleSave() {
    onUpdate(email.id, subject, body)
    setEditing(false)
  }

  function handleCancel() {
    setSubject(email.subject)
    setBody(email.body)
    setEditing(false)
  }

  return (
    <div
      className={`bg-white rounded-xl border transition-colors ${
        approved ? 'border-green-300 bg-green-50/30' : 'border-gray-200'
      }`}
    >
      {/* Email header */}
      <div className="px-5 py-4 border-b border-gray-100">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-brand-100 flex items-center justify-center">
              <span className="text-brand-700 text-xs font-bold font-mono">
                NG
              </span>
            </div>
            <div>
              <p className="text-sm font-semibold text-navy font-sans">
                NoGhosting
              </p>
              <p className="text-xs text-navy-500 font-mono">
                notifications@noghosting.org
              </p>
            </div>
          </div>
          {approved && (
            <span className="inline-flex items-center gap-1 text-xs font-medium text-green-700 bg-green-100 px-2.5 py-1 rounded-full">
              <svg
                className="w-3 h-3"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2.5}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M5 13l4 4L19 7"
                />
              </svg>
              Approved
            </span>
          )}
        </div>

        <div className="space-y-1.5 text-sm">
          <div className="flex gap-2">
            <span className="text-navy-400 w-10 shrink-0">To:</span>
            <span className="text-navy font-medium">{candidate.email}</span>
          </div>
          <div className="flex gap-2">
            <span className="text-navy-400 w-10 shrink-0">Subj:</span>
            {editing ? (
              <input
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="flex-1 px-2 py-0.5 border border-gray-200 rounded text-navy font-medium focus:outline-none focus:ring-1 focus:ring-brand"
              />
            ) : (
              <span className="text-navy font-medium">{subject}</span>
            )}
          </div>
        </div>
      </div>

      {/* Email body */}
      <div className="px-5 py-4">
        {editing ? (
          <textarea
            value={body}
            onChange={(e) => setBody(e.target.value)}
            rows={12}
            className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm text-navy-800 font-sans leading-relaxed focus:outline-none focus:ring-1 focus:ring-brand resize-y"
          />
        ) : (
          <div className="text-sm text-navy-800 font-sans leading-relaxed whitespace-pre-wrap">
            {body}
          </div>
        )}
      </div>

      {/* Footer with placeholders */}
      {(email.includeFeedbackLink || email.includeTalentPool) && (
        <div className="px-5 py-3 border-t border-gray-100 bg-gray-50/50 rounded-b-xl">
          <div className="flex flex-wrap gap-3">
            {email.includeFeedbackLink && (
              <span className="inline-flex items-center gap-1 text-xs text-navy-500 bg-white border border-gray-200 px-2 py-1 rounded">
                <svg
                  className="w-3 h-3"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
                  />
                </svg>
                Feedback link included
              </span>
            )}
            {email.includeTalentPool && (
              <span className="inline-flex items-center gap-1 text-xs text-navy-500 bg-white border border-gray-200 px-2 py-1 rounded">
                <svg
                  className="w-3 h-3"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z"
                  />
                </svg>
                Talent pool opt-in
              </span>
            )}
          </div>
        </div>
      )}

      {/* Actions */}
      <div className="px-5 py-3 border-t border-gray-100 flex items-center justify-between">
        <div>
          {editing ? (
            <div className="flex gap-2">
              <button
                onClick={handleSave}
                className="px-3 py-1.5 text-sm font-medium text-white bg-brand rounded-lg hover:bg-brand-600 transition-colors"
              >
                Save Changes
              </button>
              <button
                onClick={handleCancel}
                className="px-3 py-1.5 text-sm font-medium text-navy-500 hover:text-navy transition-colors"
              >
                Cancel
              </button>
            </div>
          ) : (
            <button
              onClick={() => setEditing(true)}
              disabled={approved}
              className="px-3 py-1.5 text-sm font-medium text-navy-500 hover:text-navy disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              Edit
            </button>
          )}
        </div>
        {!approved && !editing && (
          <button
            onClick={() => onApprove(email.id)}
            className="px-4 py-1.5 text-sm font-medium text-green-700 bg-green-50 border border-green-200 rounded-lg hover:bg-green-100 transition-colors"
          >
            Approve
          </button>
        )}
      </div>
    </div>
  )
}
