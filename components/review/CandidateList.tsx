'use client'

import { Candidate, CandidateGroup } from '@/types/candidate'
import { CandidateRow } from './CandidateRow'
import { Card, CardHeader } from '@/components/ui/Card'

interface CandidateListProps {
  groups: CandidateGroup[]
  selectedIds: Set<string>
  onToggleSelect: (candidateId: string) => void
  onToggleSelectAll: (position: string, selected: boolean) => void
  onNoteChange: (candidateId: string, note: string) => void
}

export function CandidateList({
  groups,
  selectedIds,
  onToggleSelect,
  onToggleSelectAll,
  onNoteChange
}: CandidateListProps) {
  return (
    <div className="space-y-6">
      {groups.map((group) => {
        const allSelected = group.candidates.every(c => selectedIds.has(c.id))
        const someSelected = group.candidates.some(c => selectedIds.has(c.id))

        return (
          <Card key={group.position} padding="none">
            <div className="px-4 py-4 border-b border-gray-100 dark:border-gray-800">
              <div className="flex items-center gap-4">
                <input
                  type="checkbox"
                  checked={allSelected}
                  ref={(el) => {
                    if (el) el.indeterminate = someSelected && !allSelected
                  }}
                  onChange={(e) => onToggleSelectAll(group.position, e.target.checked)}
                  className="w-4 h-4 text-coral rounded border-gray-300 dark:border-gray-600 dark:bg-gray-900 focus:ring-coral"
                />
                <div>
                  <h3 className="font-semibold text-navy dark:text-gray-100">{group.position}</h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    {group.candidates.length} candidate{group.candidates.length !== 1 ? 's' : ''}
                  </p>
                </div>
              </div>
            </div>

            <div>
              {group.candidates.map((candidate) => (
                <CandidateRow
                  key={candidate.id}
                  candidate={candidate}
                  selected={selectedIds.has(candidate.id)}
                  onToggleSelect={onToggleSelect}
                  onNoteChange={onNoteChange}
                />
              ))}
            </div>
          </Card>
        )
      })}
    </div>
  )
}
