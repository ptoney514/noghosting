import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/db'
import { requisitions, candidates } from '@/db/schema'
import { eq, and } from 'drizzle-orm'
import { parseOracleCSV, type ParseResult } from '@/lib/csv-parser'
import { parseOracleXLSX } from '@/lib/xlsx-parser'

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    const file = formData.get('file') as File | null

    if (!file) {
      return NextResponse.json(
        { error: 'No file provided' },
        { status: 400 }
      )
    }

    const isCSV = file.name.endsWith('.csv')
    const isXLSX = file.name.endsWith('.xlsx')

    if (!isCSV && !isXLSX) {
      return NextResponse.json(
        { error: 'Only CSV and XLSX files are supported' },
        { status: 400 }
      )
    }

    let parsed: ParseResult

    if (isCSV) {
      const csvText = await file.text()
      parsed = parseOracleCSV(csvText)
    } else {
      const buffer = await file.arrayBuffer()
      parsed = parseOracleXLSX(buffer)
    }

    if (parsed.errors.length > 0 && parsed.requisitions.length === 0) {
      return NextResponse.json(
        { error: 'Failed to parse file', details: parsed.errors },
        { status: 400 }
      )
    }

    let requisitionsCreated = 0
    let requisitionsUpdated = 0
    let candidatesCreated = 0
    let candidatesUpdated = 0

    for (const req of parsed.requisitions) {
      // Upsert requisition by req_number
      const existing = await db
        .select({ id: requisitions.id })
        .from(requisitions)
        .where(eq(requisitions.reqNumber, req.reqNumber))
        .limit(1)

      let requisitionId: number

      if (existing.length > 0) {
        requisitionId = existing[0].id
        await db
          .update(requisitions)
          .set({
            title: req.title,
            department: req.department,
            hiringManager: req.hiringManager,
            hiringManagerEmail: req.hiringManagerEmail,
            recruiter: req.recruiter,
            recruiterEmail: req.recruiterEmail,
            businessJustification: req.businessJustification,
            postedDate: req.postedDate,
            updatedAt: new Date(),
          })
          .where(eq(requisitions.id, requisitionId))
        requisitionsUpdated++
      } else {
        const inserted = await db
          .insert(requisitions)
          .values({
            reqNumber: req.reqNumber,
            title: req.title,
            department: req.department,
            hiringManager: req.hiringManager,
            hiringManagerEmail: req.hiringManagerEmail,
            recruiter: req.recruiter,
            recruiterEmail: req.recruiterEmail,
            businessJustification: req.businessJustification,
            postedDate: req.postedDate,
          })
          .returning({ id: requisitions.id })
        requisitionId = inserted[0].id
        requisitionsCreated++
      }

      // Upsert candidates by (requisition_id + email) to prevent duplicates on re-upload
      for (const cand of req.candidates) {
        const existingCandidate = await db
          .select({ id: candidates.id })
          .from(candidates)
          .where(
            and(
              eq(candidates.requisitionId, requisitionId),
              eq(candidates.email, cand.email)
            )
          )
          .limit(1)

        if (existingCandidate.length > 0) {
          await db
            .update(candidates)
            .set({
              fullName: cand.fullName,
              candidateType: cand.candidateType,
              applicationId: cand.applicationId,
              appliedDate: cand.applicationDate,
              currentState: cand.currentState,
              currentPhase: cand.currentPhase,
              stage: cand.stage,
              updatedAt: new Date(),
            })
            .where(eq(candidates.id, existingCandidate[0].id))
          candidatesUpdated++
        } else {
          await db.insert(candidates).values({
            requisitionId,
            fullName: cand.fullName,
            email: cand.email,
            candidateType: cand.candidateType,
            applicationId: cand.applicationId,
            appliedDate: cand.applicationDate,
            currentState: cand.currentState,
            currentPhase: cand.currentPhase,
            stage: cand.stage,
          })
          candidatesCreated++
        }
      }
    }

    return NextResponse.json({
      requisitionsCreated,
      requisitionsUpdated,
      candidatesCreated,
      candidatesUpdated,
      filteredOut: parsed.filteredOut,
      warnings: parsed.errors.length > 0 ? parsed.errors : undefined,
    })
  } catch (error) {
    console.error('Upload error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
