import { NextRequest, NextResponse } from 'next/server'
import { query } from '@/lib/db/client'

interface DbOrgSettings {
  org_name: string
  sender_name: string
  sender_title: string
  reply_to: string
  careers_url: string
  include_feedback_link: boolean
  include_survey_link: boolean
}

export async function GET(request: NextRequest) {
  // For development without database
  if (!process.env.DATABASE_URL) {
    return NextResponse.json({ settings: null })
  }

  try {
    // TODO: Get user_id from session
    const userId = null

    if (!userId) {
      return NextResponse.json({ settings: null })
    }

    const settings = await query<DbOrgSettings>(
      `SELECT org_name, sender_name, sender_title, reply_to, careers_url,
              include_feedback_link, include_survey_link
       FROM org_settings WHERE user_id = $1`,
      [userId]
    )

    if (settings.length === 0) {
      return NextResponse.json({ settings: null })
    }

    const s = settings[0]
    return NextResponse.json({
      settings: {
        orgName: s.org_name,
        senderName: s.sender_name,
        senderTitle: s.sender_title,
        replyTo: s.reply_to,
        careersUrl: s.careers_url,
        includeFeedbackLink: s.include_feedback_link,
        includeSurveyLink: s.include_survey_link
      }
    })
  } catch (error) {
    console.error('Error fetching settings:', error)
    return NextResponse.json(
      { error: 'Failed to fetch settings' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  const body = await request.json()

  // For development without database
  if (!process.env.DATABASE_URL) {
    console.log('Settings saved:', body)
    return NextResponse.json({ success: true })
  }

  try {
    // TODO: Get user_id from session
    const userId = null

    if (!userId) {
      return NextResponse.json({ success: true }) // Graceful degradation
    }

    await query(
      `INSERT INTO org_settings (
        user_id, org_name, sender_name, sender_title, reply_to, careers_url,
        include_feedback_link, include_survey_link
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      ON CONFLICT (user_id) DO UPDATE SET
        org_name = EXCLUDED.org_name,
        sender_name = EXCLUDED.sender_name,
        sender_title = EXCLUDED.sender_title,
        reply_to = EXCLUDED.reply_to,
        careers_url = EXCLUDED.careers_url,
        include_feedback_link = EXCLUDED.include_feedback_link,
        include_survey_link = EXCLUDED.include_survey_link,
        updated_at = NOW()`,
      [
        userId,
        body.orgName,
        body.senderName,
        body.senderTitle,
        body.replyTo,
        body.careersUrl,
        body.includeFeedbackLink,
        body.includeSurveyLink
      ]
    )

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error saving settings:', error)
    return NextResponse.json(
      { error: 'Failed to save settings' },
      { status: 500 }
    )
  }
}
