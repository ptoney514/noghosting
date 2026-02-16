import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/db'
import { candidates, emails } from '@/db/schema'
import { eq, sql, desc, inArray } from 'drizzle-orm'

export async function GET(request: NextRequest) {
  const reqId = request.nextUrl.searchParams.get('reqId')
  const ids = request.nextUrl.searchParams.get('ids')

  if (!reqId && !ids) {
    return NextResponse.json(
      { error: 'reqId or ids parameter is required' },
      { status: 400 }
    )
  }

  try {
    // Load by specific IDs (used by send page)
    if (ids) {
      const idList = ids.split(',').map(Number).filter(Boolean)
      if (idList.length === 0) {
        return NextResponse.json({ candidates: [] })
      }

      const rows = await db
        .select()
        .from(candidates)
        .where(inArray(candidates.id, idList))

      return NextResponse.json({ candidates: rows })
    }

    // Load by requisition ID (used by candidate list)
    const rows = await db
      .select({
        id: candidates.id,
        fullName: candidates.fullName,
        email: candidates.email,
        stage: candidates.stage,
        candidateType: candidates.candidateType,
        appliedDate: candidates.appliedDate,
        currentState: candidates.currentState,
        emailStatus: sql<string | null>`(
          select ${emails.status}
          from ${emails}
          where ${emails.candidateId} = ${candidates.id}
          order by ${emails.createdAt} desc
          limit 1
        )`.as('email_status'),
      })
      .from(candidates)
      .where(eq(candidates.requisitionId, parseInt(reqId!)))
      .orderBy(desc(candidates.createdAt))

    return NextResponse.json({ candidates: rows })
  } catch (error) {
    console.error('Error fetching candidates:', error)
    return NextResponse.json(
      { error: 'Failed to fetch candidates' },
      { status: 500 }
    )
  }
}
