import { NextRequest, NextResponse } from 'next/server'
import { query } from '@/lib/db/client'

export async function POST(request: NextRequest) {
  try {
    const { token, questionType, questionText } = await request.json()

    if (!token || !questionType) {
      return NextResponse.json(
        { error: 'Token and question type are required' },
        { status: 400 }
      )
    }

    // For development without database
    if (!process.env.DATABASE_URL) {
      console.log('Feedback submitted:', { token, questionType, questionText })
      return NextResponse.json({ success: true })
    }

    // Update the feedback request with the question
    const result = await query(
      `UPDATE feedback_requests
       SET question_type = $1,
           question_text = $2,
           status = 'submitted',
           created_at = NOW()
       WHERE token = $3 AND status = 'pending'
       RETURNING id`,
      [questionType, questionText || null, token]
    )

    if (result.length === 0) {
      return NextResponse.json(
        { error: 'Invalid token or feedback already submitted' },
        { status: 400 }
      )
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error submitting feedback:', error)
    return NextResponse.json(
      { error: 'Failed to submit feedback request' },
      { status: 500 }
    )
  }
}
