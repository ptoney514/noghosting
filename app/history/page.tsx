'use client'

import { useState, useEffect } from 'react'
import { Card, CardHeader } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Badge } from '@/components/ui/Badge'
import { StageBadge } from '@/components/review/StageBadge'
import { CandidateStage } from '@/types/candidate'

interface SentEmail {
  id: string
  candidateName: string
  position: string
  stage: CandidateStage
  subject: string
  sentAt: Date
}

export default function HistoryPage() {
  const [emails, setEmails] = useState<SentEmail[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [search, setSearch] = useState('')

  useEffect(() => {
    loadHistory()
  }, [])

  const loadHistory = async () => {
    try {
      const response = await fetch('/api/history')
      if (response.ok) {
        const data = await response.json()
        setEmails(data.emails || [])
      }
    } catch (error) {
      console.error('Failed to load history:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const filteredEmails = emails.filter(email => {
    if (!search) return true
    const searchLower = search.toLowerCase()
    return (
      email.candidateName.toLowerCase().includes(searchLower) ||
      email.position.toLowerCase().includes(searchLower) ||
      email.subject.toLowerCase().includes(searchLower)
    )
  })

  const handleExport = () => {
    const headers = ['Date', 'Candidate Name', 'Position', 'Stage', 'Subject']
    const rows = filteredEmails.map(email => [
      new Date(email.sentAt).toLocaleDateString(),
      email.candidateName,
      email.position,
      email.stage,
      email.subject
    ])

    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
    ].join('\n')

    const blob = new Blob([csvContent], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `email-history-${new Date().toISOString().split('T')[0]}.csv`
    link.click()
    URL.revokeObjectURL(url)
  }

  if (isLoading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-coral border-t-transparent rounded-full" />
      </div>
    )
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-navy mb-2">Email History</h1>
          <p className="text-gray-600">
            Track all rejection emails sent through NoGhosting
          </p>
        </div>
        <Button variant="ghost" onClick={handleExport} disabled={emails.length === 0}>
          Export CSV
        </Button>
      </div>

      {/* Search */}
      <div className="mb-6">
        <Input
          placeholder="Search by name, position, or subject..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="max-w-md"
        />
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <Card className="text-center">
          <p className="text-3xl font-bold text-navy">{emails.length}</p>
          <p className="text-sm text-gray-500">Total Sent</p>
        </Card>
        <Card className="text-center">
          <p className="text-3xl font-bold text-purple-600">
            {emails.filter(e => e.stage === 'finalist').length}
          </p>
          <p className="text-sm text-gray-500">Finalists</p>
        </Card>
        <Card className="text-center">
          <p className="text-3xl font-bold text-blue-600">
            {emails.filter(e => e.stage === 'interviewed').length}
          </p>
          <p className="text-sm text-gray-500">Interviewed</p>
        </Card>
        <Card className="text-center">
          <p className="text-3xl font-bold text-gray-600">
            {emails.filter(e => e.stage === 'applied').length}
          </p>
          <p className="text-sm text-gray-500">Applied</p>
        </Card>
      </div>

      {/* Email List */}
      {filteredEmails.length === 0 ? (
        <Card className="text-center py-12">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
            </svg>
          </div>
          <h3 className="font-semibold text-navy mb-1">No emails sent yet</h3>
          <p className="text-sm text-gray-500">
            {search ? 'No emails match your search.' : 'Emails you send will appear here.'}
          </p>
        </Card>
      ) : (
        <Card padding="none">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200 bg-gray-50">
                  <th className="text-left py-3 px-4 font-medium text-gray-500 text-sm">Date</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-500 text-sm">Candidate</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-500 text-sm">Position</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-500 text-sm">Stage</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-500 text-sm">Subject</th>
                </tr>
              </thead>
              <tbody>
                {filteredEmails.map((email) => (
                  <tr key={email.id} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="py-3 px-4 text-sm text-gray-500">
                      {new Date(email.sentAt).toLocaleDateString()}
                    </td>
                    <td className="py-3 px-4 font-medium text-navy">
                      {email.candidateName}
                    </td>
                    <td className="py-3 px-4 text-sm text-gray-600">
                      {email.position}
                    </td>
                    <td className="py-3 px-4">
                      <StageBadge stage={email.stage} />
                    </td>
                    <td className="py-3 px-4 text-sm text-gray-600 max-w-xs truncate">
                      {email.subject}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  )
}
