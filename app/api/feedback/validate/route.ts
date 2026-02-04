import { NextRequest, NextResponse } from 'next/server'
import { query } from '@/lib/db/client'

interface FeedbackRequest {
  id: string
  candidate_name: string
  position: string
  status: string
  user_id: string
}

interface OrgSettings {
  org_name: string
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const token = searchParams.get('token')

  if (!token) {
    return NextResponse.json(
      { valid: false, error: 'Token is required' },
      { status: 400 }
    )
  }

  // For development without database
  if (!process.env.DATABASE_URL) {
    return NextResponse.json({
      valid: true,
      orgName: 'Demo Company',
      position: 'Software Engineer',
      candidateName: 'John Doe',
      alreadySubmitted: false
    })
  }

  try {
    const feedbackRequests = await query<FeedbackRequest>(
      `SELECT fr.id, fr.candidate_name, fr.position, fr.status, fr.user_id
       FROM feedback_requests fr
       WHERE fr.token = $1`,
      [token]
    )

    if (feedbackRequests.length === 0) {
      return NextResponse.json(
        { valid: false, error: 'Invalid or expired feedback link' },
        { status: 404 }
      )
    }

    const feedbackRequest = feedbackRequests[0]

    // Get org name
    let orgName = 'the company'
    if (feedbackRequest.user_id) {
      const orgSettings = await query<OrgSettings>(
        `SELECT org_name FROM org_settings WHERE user_id = $1`,
        [feedbackRequest.user_id]
      )
      if (orgSettings.length > 0 && orgSettings[0].org_name) {
        orgName = orgSettings[0].org_name
      }
    }

    return NextResponse.json({
      valid: true,
      orgName,
      position: feedbackRequest.position,
      candidateName: feedbackRequest.candidate_name,
      alreadySubmitted: feedbackRequest.status === 'submitted'
    })
  } catch (error) {
    console.error('Error validating feedback token:', error)
    return NextResponse.json(
      { valid: false, error: 'Failed to validate token' },
      { status: 500 }
    )
  }
}
