import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/db'
import { emails, candidates, requisitions } from '@/db/schema'
import { eq, inArray } from 'drizzle-orm'
import { generateEmail, EmailGenerationSettings } from '@/lib/email-generator'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const {
      candidateIds,
      tone = 'professional',
      includeFeedbackLink = true,
      includeTalentPool = true,
    } = body as {
      candidateIds: number[]
      tone: EmailGenerationSettings['tone']
      includeFeedbackLink: boolean
      includeTalentPool: boolean
    }

    if (!candidateIds || candidateIds.length === 0) {
      return NextResponse.json(
        { error: 'candidateIds is required' },
        { status: 400 }
      )
    }

    // Load candidates from DB
    const candidateRows = await db
      .select()
      .from(candidates)
      .where(inArray(candidates.id, candidateIds))

    if (candidateRows.length === 0) {
      return NextResponse.json(
        { error: 'No candidates found' },
        { status: 404 }
      )
    }

    // Load requisition for each unique requisition ID
    const reqIds = Array.from(new Set(candidateRows.map((c) => c.requisitionId)))
    const reqRows = await db
      .select()
      .from(requisitions)
      .where(inArray(requisitions.id, reqIds))

    const reqMap = new Map(reqRows.map((r) => [r.id, r]))

    const settings: EmailGenerationSettings = {
      tone,
      includeFeedbackLink,
      includeTalentPool,
    }

    // Generate emails for each candidate (sequential to respect rate limits)
    const results: Array<{
      candidateId: number
      email?: typeof emails.$inferSelect
      error?: string
    }> = []

    for (const candidate of candidateRows) {
      const requisition = reqMap.get(candidate.requisitionId)
      if (!requisition) {
        results.push({
          candidateId: candidate.id,
          error: 'Requisition not found',
        })
        continue
      }

      try {
        const generated = await generateEmail(candidate, requisition, settings)

        // Store as draft in emails table
        const [inserted] = await db
          .insert(emails)
          .values({
            candidateId: candidate.id,
            requisitionId: candidate.requisitionId,
            subject: generated.subject,
            body: generated.body,
            tone,
            includeFeedbackLink,
            includeTalentPool,
            status: 'draft',
          })
          .returning()

        results.push({ candidateId: candidate.id, email: inserted })
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Generation failed'
        results.push({ candidateId: candidate.id, error: message })
      }
    }

    const generated = results.filter((r) => r.email).map((r) => r.email!)
    const errors = results.filter((r) => r.error)

    return NextResponse.json({ emails: generated, errors })
  } catch (error) {
    console.error('Error generating emails:', error)
    return NextResponse.json(
      { error: 'Failed to generate emails' },
      { status: 500 }
    )
  }
}
