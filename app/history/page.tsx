'use client'

import { useState, useEffect, useCallback } from 'react'
import { Breadcrumb } from '@/components/Breadcrumb'
import { StageBadge } from '@/components/StageBadge'

type Stage = 'finalist' | 'interviewed' | 'screened' | 'applied' | 'unknown'

interface EmailRow {
  id: number
  subject: string
  body: string
  sentAt: string
  candidateName: string
  candidateEmail: string
  stage: Stage
  position: string
  reqNumber: string
}

type FilterTab = 'all' | '7' | '30'

export default function HistoryPage() {
  const [emails, setEmails] = useState<EmailRow[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState<FilterTab>('all')
  const [expandedId, setExpandedId] = useState<number | null>(null)

  const loadHistory = useCallback(async () => {
    setIsLoading(true)
    try {
      const params = new URLSearchParams()
      if (search) params.set('search', search)
      if (filter !== 'all') params.set('days', filter)
      const qs = params.toString()
      const res = await fetch(`/api/history${qs ? `?${qs}` : ''}`)
      if (res.ok) {
        const data = await res.json()
        setEmails(data.emails)
      }
    } catch (err) {
      console.error('Failed to load history:', err)
    } finally {
      setIsLoading(false)
    }
  }, [search, filter])

  useEffect(() => {
    const timeout = setTimeout(loadHistory, 300)
    return () => clearTimeout(timeout)
  }, [loadHistory])

  const filterTabs: { label: string; value: FilterTab }[] = [
    { label: 'All', value: 'all' },
    { label: 'Last 7 days', value: '7' },
    { label: 'Last 30 days', value: '30' },
  ]

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <Breadcrumb items={[{ label: 'History' }]} />

      <h1 className="font-serif text-[28px] font-bold text-navy dark:text-gray-100 mb-1">
        Email History
      </h1>
      <p className="text-[14px] text-navy-500 dark:text-gray-400 mb-6">
        All rejection emails sent through NoGhosting
      </p>

      {/* Search + filters */}
      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        <div className="relative flex-1 max-w-md">
          <svg
            className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-navy-400"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
            />
          </svg>
          <input
            type="text"
            placeholder="Search by name, email, or requisition..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 border border-gray-200 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100 dark:placeholder-gray-500 rounded-lg text-[14px] focus:outline-none focus:ring-2 focus:ring-brand focus:border-transparent transition-all"
          />
        </div>
        <div className="flex gap-1 bg-navy-50 dark:bg-gray-800 rounded-lg p-1">
          {filterTabs.map((tab) => (
            <button
              key={tab.value}
              onClick={() => setFilter(tab.value)}
              className={`px-3 py-1.5 text-[13px] font-medium rounded-md transition-colors ${
                filter === tab.value
                  ? 'bg-white dark:bg-gray-900 text-navy dark:text-gray-100 shadow-sm'
                  : 'text-navy-500 dark:text-gray-400 hover:text-navy dark:hover:text-gray-100'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {isLoading && (
        <div className="flex items-center justify-center py-24">
          <div className="animate-spin w-8 h-8 border-4 border-brand border-t-transparent rounded-full" />
        </div>
      )}

      {!isLoading && emails.length === 0 && (
        <div className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-xl shadow-sm p-12 text-center">
          <div className="w-16 h-16 bg-gray-50 dark:bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg
              className="w-8 h-8 text-navy-400"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
              />
            </svg>
          </div>
          <h3 className="font-semibold text-navy dark:text-gray-100 mb-1">No emails found</h3>
          <p className="text-sm text-navy-500 dark:text-gray-400">
            {search
              ? 'No emails match your search criteria.'
              : 'Sent emails will appear here.'}
          </p>
        </div>
      )}

      {!isLoading && emails.length > 0 && (
        <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-100 dark:border-gray-800 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200 dark:border-gray-700 bg-navy-50 dark:bg-gray-800">
                  <th className="text-left py-3 px-4 font-medium text-navy-500 dark:text-gray-400 text-[13px]">
                    Name
                  </th>
                  <th className="text-left py-3 px-4 font-medium text-navy-500 dark:text-gray-400 text-[13px]">
                    Position
                  </th>
                  <th className="text-left py-3 px-4 font-medium text-navy-500 dark:text-gray-400 text-[13px]">
                    Stage
                  </th>
                  <th className="text-left py-3 px-4 font-medium text-navy-500 dark:text-gray-400 text-[13px]">
                    Date Sent
                  </th>
                  <th className="text-left py-3 px-4 font-medium text-navy-500 dark:text-gray-400 text-[13px]">
                    Subject
                  </th>
                </tr>
              </thead>
              <tbody>
                {emails.map((email) => {
                  const isExpanded = expandedId === email.id
                  return (
                    <tr
                      key={email.id}
                      onClick={() =>
                        setExpandedId(isExpanded ? null : email.id)
                      }
                      className="border-b border-gray-50 dark:border-gray-800 cursor-pointer hover:bg-navy-50 dark:hover:bg-gray-800 transition-colors"
                    >
                      <td
                        className="py-3 px-4 font-medium text-navy dark:text-gray-100 text-[14px]"
                        colSpan={isExpanded ? 5 : 1}
                      >
                        {isExpanded ? (
                          <div>
                            <div className="flex items-center gap-3 mb-3">
                              <span className="font-medium text-navy dark:text-gray-100">
                                {email.candidateName}
                              </span>
                              <StageBadge stage={email.stage} />
                              <span className="text-[12px] text-navy-400 dark:text-gray-500">
                                {email.position} &middot;{' '}
                                {formatDate(email.sentAt)}
                              </span>
                            </div>
                            <div className="bg-navy-50 dark:bg-gray-800 rounded-lg p-4">
                              <p className="text-[13px] font-semibold text-navy dark:text-gray-100 mb-2">
                                {email.subject}
                              </p>
                              <p className="text-[13px] text-navy-600 dark:text-gray-300 whitespace-pre-wrap leading-relaxed">
                                {email.body}
                              </p>
                            </div>
                          </div>
                        ) : (
                          email.candidateName
                        )}
                      </td>
                      {!isExpanded && (
                        <>
                          <td className="py-3 px-4 text-[13px] text-navy-500 dark:text-gray-400">
                            {email.position}
                          </td>
                          <td className="py-3 px-4">
                            <StageBadge stage={email.stage} />
                          </td>
                          <td className="py-3 px-4 text-[13px] text-navy-500 dark:text-gray-400">
                            {formatDate(email.sentAt)}
                          </td>
                          <td className="py-3 px-4 text-[13px] text-navy-500 max-w-xs truncate">
                            {email.subject}
                          </td>
                        </>
                      )}
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}

function formatDate(dateStr: string): string {
  const d = new Date(dateStr)
  return d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}
