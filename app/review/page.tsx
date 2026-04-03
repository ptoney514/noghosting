'use client'

import { useEffect, useState, useMemo } from 'react'
import { useRouter } from 'next/navigation'
import { nanoid } from 'nanoid'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { CandidateList } from '@/components/review/CandidateList'
import { Candidate, CandidateGroup, ColumnMapping, ParsedData } from '@/types/candidate'
import { detectStage, getStagePriority, getStageLabel } from '@/lib/stages'

export default function ReviewPage() {
  const router = useRouter()
  const [candidates, setCandidates] = useState<Candidate[]>([])
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set())
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    // Load data from sessionStorage
    const dataStr = sessionStorage.getItem('uploadedData')
    const mappingStr = sessionStorage.getItem('columnMapping')

    if (!dataStr || !mappingStr) {
      router.push('/')
      return
    }

    const parsedData = JSON.parse(dataStr) as ParsedData
    const mapping = JSON.parse(mappingStr) as ColumnMapping

    // Transform rows into candidates
    const transformedCandidates: Candidate[] = parsedData.rows.map(row => {
      const appliedDateStr = mapping.appliedDate ? row[mapping.appliedDate] : undefined
      let appliedDate: Date | undefined
      let daysWaiting: number | undefined

      if (appliedDateStr) {
        const parsed = new Date(appliedDateStr)
        if (!isNaN(parsed.getTime())) {
          appliedDate = parsed
          daysWaiting = Math.floor((Date.now() - parsed.getTime()) / (1000 * 60 * 60 * 24))
        }
      }

      const status = mapping.status ? row[mapping.status] : undefined

      return {
        id: nanoid(),
        name: mapping.name ? row[mapping.name] || 'Unknown' : 'Unknown',
        email: mapping.email ? row[mapping.email] || '' : '',
        position: mapping.position ? row[mapping.position] || 'Unknown Position' : 'Unknown Position',
        status,
        stage: detectStage(status),
        appliedDate,
        daysWaiting
      }
    })

    // Filter out candidates with invalid emails
    const validCandidates = transformedCandidates.filter(c =>
      c.email && c.email.includes('@')
    )

    setCandidates(validCandidates)
    // Select all by default
    setSelectedIds(new Set(validCandidates.map(c => c.id)))
    setIsLoading(false)
  }, [router])

  // Group candidates by position and sort
  const groups = useMemo((): CandidateGroup[] => {
    const groupMap = new Map<string, Candidate[]>()

    candidates.forEach(candidate => {
      const existing = groupMap.get(candidate.position) || []
      existing.push(candidate)
      groupMap.set(candidate.position, existing)
    })

    // Sort candidates within each group by stage priority (descending) then days waiting (descending)
    const sortedGroups: CandidateGroup[] = []
    groupMap.forEach((groupCandidates, position) => {
      const sorted = groupCandidates.sort((a, b) => {
        const priorityDiff = getStagePriority(b.stage) - getStagePriority(a.stage)
        if (priorityDiff !== 0) return priorityDiff
        return (b.daysWaiting || 0) - (a.daysWaiting || 0)
      })
      sortedGroups.push({ position, candidates: sorted })
    })

    // Sort groups by total candidates (descending)
    return sortedGroups.sort((a, b) => b.candidates.length - a.candidates.length)
  }, [candidates])

  // Stage counts
  const stageCounts = useMemo(() => {
    const counts: Record<string, number> = {
      finalist: 0,
      interviewed: 0,
      screened: 0,
      applied: 0,
      unknown: 0
    }
    candidates.forEach(c => {
      if (selectedIds.has(c.id)) {
        counts[c.stage]++
      }
    })
    return counts
  }, [candidates, selectedIds])

  const handleToggleSelect = (candidateId: string) => {
    setSelectedIds(prev => {
      const next = new Set(prev)
      if (next.has(candidateId)) {
        next.delete(candidateId)
      } else {
        next.add(candidateId)
      }
      return next
    })
  }

  const handleToggleSelectAll = (position: string, selected: boolean) => {
    const group = groups.find(g => g.position === position)
    if (!group) return

    setSelectedIds(prev => {
      const next = new Set(prev)
      group.candidates.forEach(c => {
        if (selected) {
          next.add(c.id)
        } else {
          next.delete(c.id)
        }
      })
      return next
    })
  }

  const handleNoteChange = (candidateId: string, note: string) => {
    setCandidates(prev =>
      prev.map(c =>
        c.id === candidateId ? { ...c, note } : c
      )
    )
  }

  const handleDraftEmails = () => {
    // Store selected candidates in sessionStorage
    const selectedCandidates = candidates.filter(c => selectedIds.has(c.id))
    sessionStorage.setItem('selectedCandidates', JSON.stringify(selectedCandidates))
    router.push('/emails')
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="animate-spin w-8 h-8 border-4 border-coral border-t-transparent rounded-full" />
      </div>
    )
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-navy dark:text-gray-100 mb-2">Review Candidates</h1>
        <p className="text-gray-600 dark:text-gray-300">
          Select the candidates you want to notify. Add notes to help AI personalize the message.
        </p>
      </div>

      {/* Summary Bar */}
      <Card className="mb-6 sticky top-[73px] z-40 shadow-md">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3">
            <span className="font-medium text-navy dark:text-gray-100">
              {selectedIds.size} of {candidates.length} selected
            </span>
            <div className="h-6 w-px bg-gray-200 dark:bg-gray-700" />
            {Object.entries(stageCounts).map(([stage, count]) => {
              if (count === 0) return null
              return (
                <Badge key={stage} variant={stage as any}>
                  {getStageLabel(stage as any)}: {count}
                </Badge>
              )
            })}
          </div>

          <div className="flex gap-3">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setSelectedIds(new Set(candidates.map(c => c.id)))}
            >
              Select All
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setSelectedIds(new Set())}
            >
              Clear
            </Button>
            <Button
              onClick={handleDraftEmails}
              disabled={selectedIds.size === 0}
            >
              Draft Emails ({selectedIds.size})
            </Button>
          </div>
        </div>
      </Card>

      {/* Candidate List */}
      {groups.length > 0 ? (
        <CandidateList
          groups={groups}
          selectedIds={selectedIds}
          onToggleSelect={handleToggleSelect}
          onToggleSelectAll={handleToggleSelectAll}
          onNoteChange={handleNoteChange}
        />
      ) : (
        <Card className="text-center py-12">
          <p className="text-gray-500 dark:text-gray-400">No candidates found with valid email addresses.</p>
          <Button variant="ghost" className="mt-4" onClick={() => router.push('/')}>
            Upload a different file
          </Button>
        </Card>
      )}

      {/* Bottom Actions */}
      <div className="flex justify-between items-center mt-8">
        <Button variant="ghost" onClick={() => router.push('/upload')}>
          Back to Mapping
        </Button>
        <Button
          onClick={handleDraftEmails}
          disabled={selectedIds.size === 0}
          size="lg"
        >
          Draft Emails for {selectedIds.size} Candidates
        </Button>
      </div>
    </div>
  )
}
