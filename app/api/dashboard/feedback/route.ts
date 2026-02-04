import { NextRequest, NextResponse } from 'next/server'
import { query } from '@/lib/db/client'
import { FeedbackRequest } from '@/types/feedback'

interface DbFeedbackRequest {
  id: string
  token: string
  candidate_name: string
  candidate_email: string
  position: string
  question_type: string
  question_text: string
  context: string
  status: string
  created_at: string
  responded_at: string
}

export async function GET(request: NextRequest) {
  // For development without database
  if (!process.env.DATABASE_URL) {
    // Return mock data
    const mockRequests: FeedbackRequest[] = [
      {
        id: '1',
        token: 'mock-token-1',
        candidateName: 'John Doe',
        candidateEmail: 'john@example.com',
        position: 'Software Engineer',
        questionType: 'understand_role',
        status: 'pending',
        createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000)
      },
      {
        id: '2',
        token: 'mock-token-2',
        candidateName: 'Jane Smith',
        candidateEmail: 'jane@example.com',
        position: 'Product Manager',
        questionType: 'materials_feedback',
        status: 'pending',
        createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000)
      },
      {
        id: '3',
        token: 'mock-token-3',
        candidateName: 'Bob Johnson',
        candidateEmail: 'bob@example.com',
        position: 'Designer',
        questionType: 'other_opportunities',
        status: 'responded',
        createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
        respondedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000)
      }
    ]

    return NextResponse.json({ requests: mockRequests })
  }

  try {
    // TODO: Get user_id from session
    const userId = null

    const dbRequests = await query<DbFeedbackRequest>(
      `SELECT id, token, candidate_name, candidate_email, position,
              question_type, question_text, context, status,
              created_at, responded_at
       FROM feedback_requests
       ${userId ? 'WHERE user_id = $1' : ''}
       ORDER BY
         CASE WHEN status = 'pending' THEN 0 ELSE 1 END,
         created_at DESC
       LIMIT 100`,
      userId ? [userId] : []
    )

    const requests: FeedbackRequest[] = dbRequests.map(r => ({
      id: r.id,
      token: r.token,
      candidateName: r.candidate_name,
      candidateEmail: r.candidate_email,
      position: r.position,
      questionType: r.question_type as FeedbackRequest['questionType'],
      questionText: r.question_text,
      context: r.context,
      status: r.status as FeedbackRequest['status'],
      createdAt: new Date(r.created_at),
      respondedAt: r.responded_at ? new Date(r.responded_at) : undefined
    }))

    return NextResponse.json({ requests })
  } catch (error) {
    console.error('Error fetching feedback requests:', error)
    return NextResponse.json(
      { error: 'Failed to fetch feedback requests' },
      { status: 500 }
    )
  }
}
