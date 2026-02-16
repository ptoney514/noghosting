import { NextRequest, NextResponse } from 'next/server'
import { Resend } from 'resend'
import { db } from '@/db'
import { emails, candidates } from '@/db/schema'
import { eq, inArray } from 'drizzle-orm'

export async function POST(request: NextRequest) {
  try {
    const { emailIds } = (await request.json()) as { emailIds: number[] }

    if (!emailIds || emailIds.length === 0) {
      return NextResponse.json(
        { error: 'emailIds is required' },
        { status: 400 }
      )
    }

    // Load email drafts
    const emailRows = await db
      .select()
      .from(emails)
      .where(inArray(emails.id, emailIds))

    if (emailRows.length === 0) {
      return NextResponse.json(
        { error: 'No emails found' },
        { status: 404 }
      )
    }

    // Load candidates for recipient addresses
    const candidateIds = emailRows.map((e) => e.candidateId)
    const candidateRows = await db
      .select()
      .from(candidates)
      .where(inArray(candidates.id, candidateIds))

    const candidateMap = new Map(candidateRows.map((c) => [c.id, c]))

    const resend = process.env.RESEND_API_KEY
      ? new Resend(process.env.RESEND_API_KEY)
      : null

    const results: Array<{
      emailId: number
      status: 'sent' | 'failed'
      messageId?: string
      error?: string
    }> = []

    for (const email of emailRows) {
      const candidate = candidateMap.get(email.candidateId)
      if (!candidate) {
        results.push({
          emailId: email.id,
          status: 'failed',
          error: 'Candidate not found',
        })
        continue
      }

      try {
        let messageId: string

        if (resend) {
          const fromAddress =
            process.env.RESEND_FROM_EMAIL ||
            'NoGhosting <notifications@noghosting.org>'

          const { data, error } = await resend.emails.send({
            from: fromAddress,
            to: [candidate.email],
            subject: email.subject,
            text: email.body,
          })

          if (error) {
            throw new Error(error.message)
          }

          messageId = data?.id || `resend-${Date.now()}`
        } else {
          // Mock send for development
          messageId = `mock-${Date.now()}-${email.id}`
        }

        // Update email status to sent
        await db
          .update(emails)
          .set({ status: 'sent', sentAt: new Date() })
          .where(eq(emails.id, email.id))

        results.push({ emailId: email.id, status: 'sent', messageId })
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Send failed'

        // Update email status to failed
        await db
          .update(emails)
          .set({ status: 'failed' })
          .where(eq(emails.id, email.id))

        results.push({ emailId: email.id, status: 'failed', error: message })
      }
    }

    const sent = results.filter((r) => r.status === 'sent').length
    const failed = results.filter((r) => r.status === 'failed').length

    return NextResponse.json({ results, summary: { sent, failed } })
  } catch (error) {
    console.error('Error sending emails:', error)
    return NextResponse.json(
      { error: 'Failed to send emails' },
      { status: 500 }
    )
  }
}
