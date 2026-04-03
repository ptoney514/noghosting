'use client'

import Link from 'next/link'

interface FloatingActionBarProps {
  reqId: string
  selectedCount: number
  selectedIds: number[]
  onClear: () => void
}

export function FloatingActionBar({
  reqId,
  selectedCount,
  selectedIds,
  onClear,
}: FloatingActionBarProps) {
  if (selectedCount === 0) return null

  const candidateParams = selectedIds.join(',')

  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 animate-slide-up">
      <div className="bg-navy rounded-xl shadow-lg px-6 py-3 flex items-center gap-4">
        <span className="text-white text-sm font-medium">
          {selectedCount} candidate{selectedCount !== 1 ? 's' : ''} selected
        </span>
        <Link
          href={`/dashboard/${reqId}/send?candidates=${candidateParams}`}
          className="bg-brand hover:bg-brand-600 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors"
        >
          Generate &amp; Send Emails
        </Link>
        <button
          onClick={onClear}
          className="text-navy-300 dark:text-gray-500 hover:text-white text-sm transition-colors"
        >
          Clear
        </button>
      </div>
    </div>
  )
}
