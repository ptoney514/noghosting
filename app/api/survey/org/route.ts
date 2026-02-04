import { NextRequest, NextResponse } from 'next/server'
import { query } from '@/lib/db/client'

interface OrgSettings {
  org_name: string
  careers_url: string
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const slug = searchParams.get('slug')

  if (!slug) {
    return NextResponse.json(
      { error: 'Slug is required' },
      { status: 400 }
    )
  }

  // For development without database
  if (!process.env.DATABASE_URL) {
    return NextResponse.json({
      name: slug.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase()),
      careersUrl: null
    })
  }

  try {
    // Try to find org by slug (org_name lowercased and hyphenated)
    const orgs = await query<OrgSettings>(
      `SELECT org_name, careers_url FROM org_settings
       WHERE LOWER(REPLACE(org_name, ' ', '-')) = $1
       LIMIT 1`,
      [slug.toLowerCase()]
    )

    if (orgs.length === 0) {
      // Return a formatted version of the slug as the name
      return NextResponse.json({
        name: slug.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase()),
        careersUrl: null
      })
    }

    return NextResponse.json({
      name: orgs[0].org_name,
      careersUrl: orgs[0].careers_url
    })
  } catch (error) {
    console.error('Error fetching org info:', error)
    return NextResponse.json(
      { error: 'Failed to fetch org info' },
      { status: 500 }
    )
  }
}
