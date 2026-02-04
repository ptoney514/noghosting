import { NextRequest, NextResponse } from 'next/server'
import { query } from '@/lib/db/client'

export async function POST(request: NextRequest) {
  try {
    const {
      orgSlug,
      experienceRating,
      communicationRating,
      informedStatus,
      comments,
      position
    } = await request.json()

    if (!orgSlug || !experienceRating || !communicationRating || !informedStatus) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    // For development without database
    if (!process.env.DATABASE_URL) {
      console.log('Survey submitted:', {
        orgSlug,
        experienceRating,
        communicationRating,
        informedStatus,
        comments,
        position
      })
      return NextResponse.json({ success: true })
    }

    // Insert anonymous survey response
    await query(
      `INSERT INTO survey_responses (
        org_slug,
        position,
        experience_rating,
        communication_rating,
        informed_status,
        comments
      ) VALUES ($1, $2, $3, $4, $5, $6)`,
      [
        orgSlug,
        position || null,
        experienceRating,
        communicationRating,
        informedStatus,
        comments || null
      ]
    )

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error submitting survey:', error)
    return NextResponse.json(
      { error: 'Failed to submit survey' },
      { status: 500 }
    )
  }
}
