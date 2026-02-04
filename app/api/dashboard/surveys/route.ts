import { NextRequest, NextResponse } from 'next/server'
import { query } from '@/lib/db/client'

interface SurveyAggregateRow {
  total_responses: string
  avg_experience_rating: string
  avg_communication_rating: string
  yes_count: string
  somewhat_count: string
  no_count: string
}

interface CommentRow {
  comments: string
}

export async function GET(request: NextRequest) {
  // For development without database
  if (!process.env.DATABASE_URL) {
    // Return mock data
    return NextResponse.json({
      totalResponses: 12,
      avgExperienceRating: 3.8,
      avgCommunicationRating: 4.1,
      informedBreakdown: {
        yes: 5,
        somewhat: 5,
        no: 2
      },
      recentComments: [
        'The interview process was well-organized and the team was friendly.',
        'Would have appreciated more feedback on why I wasn\'t selected.',
        'Communication was excellent throughout. Even though I didn\'t get the job, I felt respected.'
      ]
    })
  }

  try {
    // TODO: Get user_id/org_id from session

    // Aggregate survey results
    const aggregates = await query<SurveyAggregateRow>(
      `SELECT
        COUNT(*) as total_responses,
        AVG(experience_rating) as avg_experience_rating,
        AVG(communication_rating) as avg_communication_rating,
        SUM(CASE WHEN informed_status = 'yes' THEN 1 ELSE 0 END) as yes_count,
        SUM(CASE WHEN informed_status = 'somewhat' THEN 1 ELSE 0 END) as somewhat_count,
        SUM(CASE WHEN informed_status = 'no' THEN 1 ELSE 0 END) as no_count
       FROM survey_responses
       WHERE created_at > NOW() - INTERVAL '90 days'`
    )

    const agg = aggregates[0]

    // Get recent comments
    const comments = await query<CommentRow>(
      `SELECT comments FROM survey_responses
       WHERE comments IS NOT NULL AND comments != ''
       ORDER BY created_at DESC
       LIMIT 10`
    )

    return NextResponse.json({
      totalResponses: parseInt(agg.total_responses) || 0,
      avgExperienceRating: parseFloat(agg.avg_experience_rating) || 0,
      avgCommunicationRating: parseFloat(agg.avg_communication_rating) || 0,
      informedBreakdown: {
        yes: parseInt(agg.yes_count) || 0,
        somewhat: parseInt(agg.somewhat_count) || 0,
        no: parseInt(agg.no_count) || 0
      },
      recentComments: comments.map(c => c.comments)
    })
  } catch (error) {
    console.error('Error fetching survey aggregates:', error)
    return NextResponse.json(
      { error: 'Failed to fetch survey data' },
      { status: 500 }
    )
  }
}
