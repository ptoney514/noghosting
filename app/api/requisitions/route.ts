import { NextResponse } from 'next/server'
import { db } from '@/db'
import { requisitions, candidates, emails } from '@/db/schema'
import { sql, eq } from 'drizzle-orm'

export async function GET() {
  try {
    const rows = await db
      .select({
        id: requisitions.id,
        reqNumber: requisitions.reqNumber,
        title: requisitions.title,
        department: requisitions.department,
        hiringManager: requisitions.hiringManager,
        postedDate: requisitions.postedDate,
        status: requisitions.status,
        candidateCount: sql<number>`count(distinct ${candidates.id})`.as('candidate_count'),
        sentCount: sql<number>`count(distinct case when ${emails.status} = 'sent' then ${emails.id} end)`.as('sent_count'),
        pendingCount: sql<number>`count(distinct case when ${emails.status} is null or ${emails.status} != 'sent' then ${candidates.id} end)`.as('pending_count'),
      })
      .from(requisitions)
      .leftJoin(candidates, eq(candidates.requisitionId, requisitions.id))
      .leftJoin(emails, eq(emails.candidateId, candidates.id))
      .groupBy(requisitions.id)
      .orderBy(requisitions.createdAt)

    const typedRows = rows.map(row => ({
      ...row,
      candidateCount: Number(row.candidateCount),
      sentCount: Number(row.sentCount),
      pendingCount: Number(row.pendingCount),
    }))

    return NextResponse.json({ requisitions: typedRows })
  } catch (error) {
    console.error('Error fetching requisitions:', error)
    return NextResponse.json(
      { error: 'Failed to fetch requisitions' },
      { status: 500 }
    )
  }
}
