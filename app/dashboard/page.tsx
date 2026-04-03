'use client'

import { useState, useEffect } from 'react'
import { Breadcrumb } from '@/components/Breadcrumb'
import { StatBox } from '@/components/StatBox'
import { RequisitionCard } from '@/components/RequisitionCard'

interface RequisitionRow {
  id: number
  reqNumber: string
  title: string
  department: string
  hiringManager: string
  postedDate: string
  status: string
  candidateCount: number
  sentCount: number
  pendingCount: number
}

export default function DashboardPage() {
  const [requisitions, setRequisitions] = useState<RequisitionRow[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch('/api/requisitions')
        if (!res.ok) throw new Error('Failed to load')
        const data = await res.json()
        setRequisitions(data.requisitions)
      } catch (err) {
        setError('Failed to load requisitions. Please try again.')
        console.error(err)
      } finally {
        setIsLoading(false)
      }
    }
    load()
  }, [])

  const totalCandidates = requisitions.reduce((s, r) => s + r.candidateCount, 0)
  const totalSent = requisitions.reduce((s, r) => s + r.sentCount, 0)
  const totalPending = requisitions.reduce((s, r) => s + r.pendingCount, 0)

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <Breadcrumb items={[{ label: 'Dashboard' }]} />

      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-6 mb-8">
        <div>
          <h1 className="font-serif text-[28px] font-bold text-navy dark:text-gray-100">
            Requisitions
          </h1>
          <p className="text-[14px] text-navy-500 dark:text-gray-400 mt-1">
            Manage rejection emails for each open requisition
          </p>
        </div>

        <div className="flex gap-3">
          <StatBox label="Total Candidates" value={totalCandidates} />
          <StatBox label="Emails Sent" value={totalSent} />
          <StatBox
            label="Pending"
            value={totalPending}
            subtitle={totalPending > 0 ? 'Need attention' : undefined}
          />
        </div>
      </div>

      {isLoading && (
        <div className="flex items-center justify-center py-24">
          <div className="animate-spin w-8 h-8 border-4 border-brand border-t-transparent rounded-full" />
        </div>
      )}

      {error && (
        <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl p-6 text-center">
          <p className="text-red-700 dark:text-red-400 text-sm">{error}</p>
        </div>
      )}

      {!isLoading && !error && requisitions.length === 0 && (
        <div className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-xl shadow-sm p-12 text-center">
          <div className="w-16 h-16 bg-brand-50 dark:bg-brand-900/20 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-brand" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          </div>
          <h3 className="font-semibold text-navy dark:text-gray-100 mb-1">No requisitions yet</h3>
          <p className="text-sm text-navy-500 dark:text-gray-400">
            Upload a candidate CSV to get started.
          </p>
        </div>
      )}

      {!isLoading && !error && requisitions.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {requisitions.map((req) => (
            <RequisitionCard
              key={req.id}
              id={req.id}
              reqNumber={req.reqNumber}
              title={req.title}
              department={req.department}
              hiringManager={req.hiringManager}
              postedDate={req.postedDate}
              candidateCount={req.candidateCount}
              sentCount={req.sentCount}
              pendingCount={req.pendingCount}
            />
          ))}
        </div>
      )}
    </div>
  )
}
