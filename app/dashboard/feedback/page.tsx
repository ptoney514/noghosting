'use client'

import { useState, useEffect } from 'react'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { FeedbackCard } from '@/components/dashboard/FeedbackCard'
import { FeedbackRequest } from '@/types/feedback'
import Link from 'next/link'

export default function FeedbackQueuePage() {
  const [requests, setRequests] = useState<FeedbackRequest[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [filter, setFilter] = useState<'all' | 'pending' | 'responded'>('pending')

  useEffect(() => {
    loadRequests()
  }, [])

  const loadRequests = async () => {
    try {
      const response = await fetch('/api/dashboard/feedback')
      if (response.ok) {
        const data = await response.json()
        setRequests(data.requests || [])
      }
    } catch (error) {
      console.error('Failed to load feedback requests:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleRespond = async (requestId: string, responseText: string) => {
    try {
      const response = await fetch('/api/feedback/respond', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ requestId, responseText })
      })

      if (response.ok) {
        // Update local state
        setRequests(prev =>
          prev.map(r =>
            r.id === requestId
              ? { ...r, status: 'responded' as const, respondedAt: new Date() }
              : r
          )
        )
      }
    } catch (error) {
      console.error('Failed to send response:', error)
    }
  }

  const filteredRequests = requests.filter(r => {
    if (filter === 'all') return true
    return r.status === filter
  })

  const pendingCount = requests.filter(r => r.status === 'pending').length
  const respondedCount = requests.filter(r => r.status === 'responded').length

  if (isLoading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-coral border-t-transparent rounded-full" />
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-navy dark:text-gray-100 mb-2">Feedback Queue</h1>
          <p className="text-gray-600 dark:text-gray-300">
            Respond to feedback requests from candidates
          </p>
        </div>
        <Link href="/dashboard/surveys">
          <Button variant="ghost">View Survey Results</Button>
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        <Card className="text-center">
          <p className="text-3xl font-bold text-amber">{pendingCount}</p>
          <p className="text-sm text-gray-500 dark:text-gray-400">Pending</p>
        </Card>
        <Card className="text-center">
          <p className="text-3xl font-bold text-green">{respondedCount}</p>
          <p className="text-sm text-gray-500 dark:text-gray-400">Responded</p>
        </Card>
        <Card className="text-center">
          <p className="text-3xl font-bold text-navy dark:text-gray-100">{requests.length}</p>
          <p className="text-sm text-gray-500 dark:text-gray-400">Total</p>
        </Card>
      </div>

      {/* Filter */}
      <div className="flex gap-2 mb-6">
        {[
          { value: 'pending' as const, label: 'Pending' },
          { value: 'responded' as const, label: 'Responded' },
          { value: 'all' as const, label: 'All' }
        ].map(option => (
          <button
            key={option.value}
            onClick={() => setFilter(option.value)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              filter === option.value
                ? 'bg-coral text-white'
                : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
            }`}
          >
            {option.label}
          </button>
        ))}
      </div>

      {/* Request List */}
      {filteredRequests.length === 0 ? (
        <Card className="text-center py-12">
          <div className="w-16 h-16 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
            </svg>
          </div>
          <h3 className="font-semibold text-navy dark:text-gray-100 mb-1">No feedback requests</h3>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            {filter === 'pending'
              ? 'All caught up! No pending requests.'
              : 'No feedback requests yet.'}
          </p>
        </Card>
      ) : (
        <div className="space-y-4">
          {filteredRequests.map(request => (
            <FeedbackCard
              key={request.id}
              request={request}
              onRespond={handleRespond}
            />
          ))}
        </div>
      )}
    </div>
  )
}
