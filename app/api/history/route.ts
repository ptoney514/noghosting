import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/db'
import { emails, candidates, requisitions } from '@/db/schema'
import { eq, desc, sql, and, gte } from 'drizzle-orm'

export async function GET(request: NextRequest) {
  const search = request.nextUrl.searchParams.get('search') || ''
  const days = request.nextUrl.searchParams.get('days')

  try {
    const conditions = [eq(emails.status, 'sent')]

    if (days) {
      const daysAgo = new Date()
      daysAgo.setDate(daysAgo.getDate() - parseInt(days))
      conditions.push(gte(emails.sentAt, daysAgo))
    }

    if (search) {
      conditions.push(
        sql`(
          ${candidates.fullName} ilike ${'%' + search + '%'}
          or ${candidates.email} ilike ${'%' + search + '%'}
          or ${requisitions.title} ilike ${'%' + search + '%'}
          or ${emails.subject} ilike ${'%' + search + '%'}
        )`
      )
    }

    const rows = await db
      .select({
        id: emails.id,
        subject: emails.subject,
        body: emails.body,
        sentAt: emails.sentAt,
        candidateName: candidates.fullName,
        candidateEmail: candidates.email,
        stage: candidates.stage,
        position: requisitions.title,
        reqNumber: requisitions.reqNumber,
      })
      .from(emails)
      .innerJoin(candidates, eq(emails.candidateId, candidates.id))
      .innerJoin(requisitions, eq(emails.requisitionId, requisitions.id))
      .where(and(...conditions))
      .orderBy(desc(emails.sentAt))
      .limit(500)

    return NextResponse.json({ emails: rows })
  } catch (error) {
    console.error('Error fetching history:', error)
    return NextResponse.json(
      { error: 'Failed to fetch email history' },
      { status: 500 }
    )
  }
}
