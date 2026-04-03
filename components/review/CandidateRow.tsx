'use client'

import { useState } from 'react'
import { Candidate } from '@/types/candidate'
import { StageBadge } from './StageBadge'

interface CandidateRowProps {
  candidate: Candidate
  onNoteChange: (candidateId: string, note: string) => void
  selected: boolean
  onToggleSelect: (candidateId: string) => void
}

export function CandidateRow({
  candidate,
  onNoteChange,
  selected,
  onToggleSelect
}: CandidateRowProps) {
  const [showNote, setShowNote] = useState(false)

  return (
    <div className="border-b border-gray-100 dark:border-gray-800 last:border-0">
      <div className="flex items-center gap-4 py-4 px-4">
        <input
          type="checkbox"
          checked={selected}
          onChange={() => onToggleSelect(candidate.id)}
          className="w-4 h-4 text-coral rounded border-gray-300 dark:border-gray-600 dark:bg-gray-900 focus:ring-coral"
        />

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-3">
            <p className="font-medium text-navy dark:text-gray-100 truncate">{candidate.name}</p>
            <StageBadge stage={candidate.stage} />
          </div>
          <p className="text-sm text-gray-500 dark:text-gray-400 truncate">{candidate.email}</p>
        </div>

        <div className="text-right">
          {candidate.daysWaiting !== undefined && (
            <p className="text-sm text-gray-500 dark:text-gray-400">
              {candidate.daysWaiting === 0
                ? 'Today'
                : `${candidate.daysWaiting}d waiting`}
            </p>
          )}
          {candidate.status && (
            <p className="text-xs text-gray-400 dark:text-gray-500 truncate max-w-[150px]">
              {candidate.status}
            </p>
          )}
        </div>

        <button
          onClick={() => setShowNote(!showNote)}
          className="text-gray-400 hover:text-coral transition-colors"
          title="Add note for AI context"
        >
          <svg
            className={`w-5 h-5 ${candidate.note ? 'text-coral' : ''}`}
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
            />
          </svg>
        </button>
      </div>

      {showNote && (
        <div className="px-4 pb-4 pl-12">
          <textarea
            value={candidate.note || ''}
            onChange={(e) => onNoteChange(candidate.id, e.target.value)}
            placeholder="Add context for the AI (e.g., 'Very strong technical skills, would be great for future roles')"
            className="w-full px-3 py-2 text-sm border border-gray-200 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100 rounded-lg focus:outline-none focus:ring-2 focus:ring-coral focus:border-transparent resize-none"
            rows={2}
          />
        </div>
      )}
    </div>
  )
}
