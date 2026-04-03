'use client'

import { useState, useEffect, useCallback } from 'react'
import { useParams } from 'next/navigation'
import { Breadcrumb } from '@/components/Breadcrumb'
import { StageBadge } from '@/components/StageBadge'
import { EmailStatusBadge } from '@/components/EmailStatusBadge'
import { Checkbox } from '@/components/Checkbox'
import { FloatingActionBar } from '@/components/FloatingActionBar'

type Stage = 'finalist' | 'interviewed' | 'screened' | 'applied' | 'unknown'
type EmailStatus = 'draft' | 'sent' | 'failed' | null

interface CandidateRow {
  id: number
  fullName: string
  email: string
  stage: Stage
  candidateType: string | null
  appliedDate: string | null
  currentState: string | null
  emailStatus: EmailStatus
}

interface ReqInfo {
  title: string
  reqNumber: string
}

export default function CandidateListPage() {
  const { reqId } = useParams<{ reqId: string }>()
  const [candidates, setCandidates] = useState<CandidateRow[]>([])
  const [reqInfo, setReqInfo] = useState<ReqInfo | null>(null)
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set())
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    async function load() {
      try {
        const [candRes, reqRes] = await Promise.all([
          fetch(`/api/candidates?reqId=${reqId}`),
          fetch('/api/requisitions'),
        ])
        if (candRes.ok) {
          const data = await candRes.json()
          setCandidates(data.candidates)
        }
        if (reqRes.ok) {
          const data = await reqRes.json()
          const req = data.requisitions.find(
            (r: { id: number }) => r.id === parseInt(reqId)
          )
          if (req) {
            setReqInfo({ title: req.title, reqNumber: req.reqNumber })
          }
        }
      } catch (err) {
        console.error('Failed to load candidates:', err)
      } finally {
        setIsLoading(false)
      }
    }
    load()
  }, [reqId])

  const unsentCandidates = candidates.filter(
    (c) => c.emailStatus !== 'sent'
  )

  const toggleCandidate = useCallback((id: number) => {
    setSelectedIds((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }, [])

  const selectAllUnsent = useCallback(() => {
    setSelectedIds(new Set(unsentCandidates.map((c) => c.id)))
  }, [unsentCandidates])

  const clearSelection = useCallback(() => {
    setSelectedIds(new Set())
  }, [])

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <Breadcrumb
        items={[
          { label: 'Dashboard', href: '/dashboard' },
          { label: reqInfo?.title || 'Requisition' },
        ]}
      />

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h1 className="font-serif text-[24px] font-bold text-navy dark:text-gray-100">
            {reqInfo?.title || 'Candidates'}
          </h1>
          {reqInfo?.reqNumber && (
            <p className="font-mono text-[12px] text-navy-400 dark:text-gray-500 mt-0.5">
              {reqInfo.reqNumber}
            </p>
          )}
        </div>
        {unsentCandidates.length > 0 && (
          <button
            onClick={selectAllUnsent}
            className="text-sm font-medium text-brand hover:text-brand-700 transition-colors"
          >
            Select all unsent ({unsentCandidates.length})
          </button>
        )}
      </div>

      {isLoading && (
        <div className="flex items-center justify-center py-24">
          <div className="animate-spin w-8 h-8 border-4 border-brand border-t-transparent rounded-full" />
        </div>
      )}

      {!isLoading && candidates.length === 0 && (
        <div className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-xl shadow-sm p-12 text-center">
          <h3 className="font-semibold text-navy dark:text-gray-100 mb-1">No candidates found</h3>
          <p className="text-sm text-navy-500 dark:text-gray-400">
            This requisition has no candidates yet.
          </p>
        </div>
      )}

      {!isLoading && candidates.length > 0 && (
        <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-100 dark:border-gray-800 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200 dark:border-gray-700 bg-navy-50 dark:bg-gray-800">
                  <th className="w-12 py-3 px-4" />
                  <th className="text-left py-3 px-4 font-medium text-navy-500 dark:text-gray-400 text-[13px]">
                    Name
                  </th>
                  <th className="text-left py-3 px-4 font-medium text-navy-500 dark:text-gray-400 text-[13px]">
                    Email
                  </th>
                  <th className="text-left py-3 px-4 font-medium text-navy-500 dark:text-gray-400 text-[13px]">
                    Stage
                  </th>
                  <th className="text-left py-3 px-4 font-medium text-navy-500 dark:text-gray-400 text-[13px]">
                    Email Status
                  </th>
                </tr>
              </thead>
              <tbody>
                {candidates.map((c) => {
                  const isSent = c.emailStatus === 'sent'
                  const isSelected = selectedIds.has(c.id)
                  return (
                    <tr
                      key={c.id}
                      className={`border-b border-gray-50 dark:border-gray-800 transition-colors ${
                        isSelected ? 'bg-[#FFF7ED] dark:bg-brand-900/20' : 'hover:bg-navy-50 dark:hover:bg-gray-800'
                      }`}
                    >
                      <td className="py-3 px-4">
                        {!isSent && (
                          <Checkbox
                            checked={isSelected}
                            onChange={() => toggleCandidate(c.id)}
                          />
                        )}
                      </td>
                      <td className="py-3 px-4 font-medium text-navy dark:text-gray-100 text-[14px]">
                        {c.fullName}
                      </td>
                      <td className="py-3 px-4 text-[13px] text-navy-500 dark:text-gray-400">
                        {c.email}
                      </td>
                      <td className="py-3 px-4">
                        <StageBadge stage={c.stage} />
                      </td>
                      <td className="py-3 px-4">
                        <EmailStatusBadge
                          status={c.emailStatus || 'unsent'}
                        />
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <FloatingActionBar
        reqId={reqId}
        selectedCount={selectedIds.size}
        selectedIds={Array.from(selectedIds)}
        onClear={clearSelection}
      />

      {/* Add bottom padding when action bar is visible */}
      {selectedIds.size > 0 && <div className="h-20" />}
    </div>
  )
}
