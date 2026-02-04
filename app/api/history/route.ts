import { NextRequest, NextResponse } from 'next/server'
import { query } from '@/lib/db/client'

interface DbSentEmail {
  id: string
  candidate_name: string
  position: string
  stage: string
  subject: string
  sent_at: string
}

export async function GET(request: NextRequest) {
  // For development without database
  if (!process.env.DATABASE_URL) {
    // Return mock data
    return NextResponse.json({
      emails: [
        {
          id: '1',
          candidateName: 'John Doe',
          position: 'Software Engineer',
          stage: 'interviewed',
          subject: 'Thank you for interviewing with us, John',
          sentAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000)
        },
        {
          id: '2',
          candidateName: 'Jane Smith',
          position: 'Product Manager',
          stage: 'finalist',
          subject: 'Thank you for interviewing with us, Jane',
          sentAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000)
        },
        {
          id: '3',
          candidateName: 'Bob Johnson',
          position: 'Designer',
          stage: 'applied',
          subject: 'Your application to Acme Corp',
          sentAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000)
        }
      ]
    })
  }

  try {
    // TODO: Get user_id from session
    const userId = null

    const sentEmails = await query<DbSentEmail>(
      `SELECT id, candidate_name, position, stage, subject, sent_at
       FROM sent_emails
       ${userId ? 'WHERE user_id = $1' : ''}
       ORDER BY sent_at DESC
       LIMIT 500`,
      userId ? [userId] : []
    )

    const emails = sentEmails.map(e => ({
      id: e.id,
      candidateName: e.candidate_name,
      position: e.position,
      stage: e.stage,
      subject: e.subject,
      sentAt: new Date(e.sent_at)
    }))

    return NextResponse.json({ emails })
  } catch (error) {
    console.error('Error fetching email history:', error)
    return NextResponse.json(
      { error: 'Failed to fetch email history' },
      { status: 500 }
    )
  }
}
