'use client'

import { useState, useEffect } from 'react'
import { Card, CardHeader } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { StatCard } from '@/components/dashboard/StatCard'
import { StarRating } from '@/components/ui/StarRating'
import Link from 'next/link'

interface SurveyAggregates {
  totalResponses: number
  avgExperienceRating: number
  avgCommunicationRating: number
  informedBreakdown: {
    yes: number
    somewhat: number
    no: number
  }
  recentComments: string[]
}

export default function SurveyDashboardPage() {
  const [data, setData] = useState<SurveyAggregates | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    loadSurveyData()
  }, [])

  const loadSurveyData = async () => {
    try {
      const response = await fetch('/api/dashboard/surveys')
      if (response.ok) {
        const result = await response.json()
        setData(result)
      }
    } catch (error) {
      console.error('Failed to load survey data:', error)
    } finally {
      setIsLoading(false)
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-coral border-t-transparent rounded-full" />
      </div>
    )
  }

  const hasEnoughData = data && data.totalResponses >= 5

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-navy dark:text-gray-100 mb-2">Survey Results</h1>
          <p className="text-gray-600 dark:text-gray-300">
            Anonymous feedback from candidates about your hiring process
          </p>
        </div>
        <Link href="/dashboard/feedback">
          <Button variant="ghost">View Feedback Queue</Button>
        </Link>
      </div>

      {!hasEnoughData ? (
        <Card className="text-center py-12">
          <div className="w-16 h-16 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
          </div>
          <h3 className="font-semibold text-navy dark:text-gray-100 mb-2">Not Enough Data Yet</h3>
          <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
            Survey results will appear once you have at least 5 responses.
            <br />
            Currently: {data?.totalResponses || 0} response{(data?.totalResponses || 0) !== 1 ? 's' : ''}
          </p>
          <p className="text-xs text-gray-400 dark:text-gray-500">
            This threshold helps protect candidate anonymity.
          </p>
        </Card>
      ) : (
        <>
          {/* Stats Grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            <StatCard
              title="Total Responses"
              value={data.totalResponses}
            />
            <StatCard
              title="Overall Experience"
              value={data.avgExperienceRating.toFixed(1)}
              type="rating"
            />
            <StatCard
              title="Communication"
              value={data.avgCommunicationRating.toFixed(1)}
              type="rating"
            />
            <StatCard
              title="Kept Informed (Yes)"
              value={Math.round((data.informedBreakdown.yes / data.totalResponses) * 100)}
              type="percentage"
            />
          </div>

          {/* Informed Breakdown */}
          <Card className="mb-8">
            <CardHeader
              title="How informed did candidates feel?"
              description="Response breakdown for the question: 'Did you feel kept informed throughout the hiring process?'"
            />
            <div className="space-y-4">
              {[
                { key: 'yes', label: 'Yes, I always knew where I stood', color: 'bg-green' },
                { key: 'somewhat', label: 'Somewhat, but I had to follow up', color: 'bg-amber' },
                { key: 'no', label: 'No, I was often left wondering', color: 'bg-red-500' }
              ].map(item => {
                const count = data.informedBreakdown[item.key as keyof typeof data.informedBreakdown]
                const percentage = Math.round((count / data.totalResponses) * 100)
                return (
                  <div key={item.key}>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-gray-600 dark:text-gray-300">{item.label}</span>
                      <span className="font-medium">{percentage}%</span>
                    </div>
                    <div className="h-3 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden">
                      <div
                        className={`h-full ${item.color} rounded-full transition-all`}
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>
                )
              })}
            </div>
          </Card>

          {/* Recent Comments */}
          {data.recentComments && data.recentComments.length > 0 && (
            <Card>
              <CardHeader
                title="Recent Comments"
                description="Anonymous feedback from candidates"
              />
              <div className="space-y-4">
                {data.recentComments.map((comment, index) => (
                  <div
                    key={index}
                    className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4 text-sm text-gray-700 dark:text-gray-300"
                  >
                    &ldquo;{comment}&rdquo;
                  </div>
                ))}
              </div>
            </Card>
          )}
        </>
      )}
    </div>
  )
}
