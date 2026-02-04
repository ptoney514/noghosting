import { NextRequest, NextResponse } from 'next/server'
import { query } from '@/lib/db/client'

export async function POST(request: NextRequest) {
  try {
    const { requestId, responseText } = await request.json()

    if (!requestId || !responseText) {
      return NextResponse.json(
        { error: 'Request ID and response text are required' },
        { status: 400 }
      )
    }

    // For development without database
    if (!process.env.DATABASE_URL) {
      console.log('Feedback response:', { requestId, responseText })
      return NextResponse.json({ success: true })
    }

    // Create the response
    await query(
      `INSERT INTO feedback_responses (request_id, response_text)
       VALUES ($1, $2)`,
      [requestId, responseText]
    )

    // Update the request status
    await query(
      `UPDATE feedback_requests
       SET status = 'responded',
           responded_at = NOW()
       WHERE id = $1`,
      [requestId]
    )

    // TODO: Send email to candidate with the response

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error responding to feedback:', error)
    return NextResponse.json(
      { error: 'Failed to send response' },
      { status: 500 }
    )
  }
}
