import { NextRequest, NextResponse } from 'next/server'
import Anthropic from '@anthropic-ai/sdk'

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY || ''
})

export async function POST(request: NextRequest) {
  try {
    const { prompt } = await request.json()

    if (!prompt) {
      return NextResponse.json(
        { error: 'Prompt is required' },
        { status: 400 }
      )
    }

    if (!process.env.ANTHROPIC_API_KEY) {
      // Return a mock response for development without API key
      return NextResponse.json({
        content: generateMockEmail(prompt)
      })
    }

    const message = await anthropic.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 1024,
      messages: [
        {
          role: 'user',
          content: prompt
        }
      ]
    })

    const content = message.content[0]
    if (content.type !== 'text') {
      return NextResponse.json(
        { error: 'Unexpected response type' },
        { status: 500 }
      )
    }

    return NextResponse.json({ content: content.text })
  } catch (error) {
    console.error('Error generating email:', error)
    return NextResponse.json(
      { error: 'Failed to generate email' },
      { status: 500 }
    )
  }
}

// Mock email generator for development/demo
function generateMockEmail(prompt: string): string {
  // Extract candidate name and position from prompt
  const nameMatch = prompt.match(/Name:\s*(.+?)(?:\n|$)/i)
  const positionMatch = prompt.match(/Position applied for:\s*(.+?)(?:\n|$)/i)
  const stageMatch = prompt.match(/Stage reached:\s*(.+?)(?:\n|$)/i)
  const orgMatch = prompt.match(/Organization:\s*(.+?)(?:\n|$)/i)
  const senderMatch = prompt.match(/Sender name:\s*(.+?)(?:\n|$)/i)

  const name = nameMatch?.[1]?.trim() || 'Candidate'
  const position = positionMatch?.[1]?.trim() || 'the position'
  const stage = stageMatch?.[1]?.trim() || 'applied'
  const org = orgMatch?.[1]?.trim() || 'our company'
  const sender = senderMatch?.[1]?.trim() || 'The Hiring Team'

  const firstName = name.split(' ')[0]

  if (stage === 'finalist') {
    return `SUBJECT: Thank you for interviewing with us, ${firstName}

Hi ${firstName},

I wanted to personally reach out to thank you for the time and effort you put into interviewing with us for the ${position} role. Getting to know you through our conversations was genuinely enjoyable, and this decision was far from easy.

After much deliberation, we've decided to move forward with another candidate whose experience more closely matched some specific technical requirements we had. I want to be clear - this doesn't diminish how impressed we were with you.

I'd genuinely encourage you to apply again when you see roles that interest you at ${org}. Please don't hesitate to reach out directly if you'd like to discuss feedback or future opportunities.

Wishing you all the best in your search.

Warm regards,
${sender}`
  }

  if (stage === 'interviewed') {
    return `SUBJECT: Update on your ${position} application

Hi ${firstName},

Thank you for taking the time to interview with us for the ${position} position. I appreciated the opportunity to learn more about your background and experience.

After careful consideration, we've decided to proceed with other candidates whose qualifications more closely align with our current needs. This was a competitive process with many strong applicants.

I encourage you to keep an eye on our careers page for future opportunities that might be a good fit.

Best of luck with your job search.

Best regards,
${sender}`
  }

  if (stage === 'screened') {
    return `SUBJECT: Following up on your application to ${org}

Hi ${firstName},

Thank you for speaking with us about the ${position} role. I enjoyed our conversation and appreciated learning about your background.

After reviewing all candidates, we've decided to move forward with applicants whose experience is a closer match for this particular role. I hope you won't be discouraged - finding the right fit is a two-way street.

Please do consider applying for other positions at ${org} that align with your skills and interests.

Best,
${sender}`
  }

  // Default for applied/unknown
  return `SUBJECT: Your application to ${org}

Hi ${firstName},

Thank you for your interest in the ${position} role at ${org} and for taking the time to apply.

We've reviewed your application and, while we were impressed with your background, we've decided to move forward with candidates whose experience more closely matches our current needs.

We encourage you to apply for future openings that match your qualifications. We wish you the best in your job search.

Best regards,
${sender}`
}
