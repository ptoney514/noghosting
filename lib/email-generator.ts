import Anthropic from '@anthropic-ai/sdk'
import { Candidate, Requisition } from '@/db/schema'

export interface EmailGenerationSettings {
  tone: 'professional' | 'warm' | 'direct'
  includeFeedbackLink: boolean
  includeTalentPool: boolean
}

export interface GeneratedEmailContent {
  subject: string
  body: string
}

const toneGuidance: Record<EmailGenerationSettings['tone'], string> = {
  professional: 'Use a polished, corporate-appropriate tone. Be respectful and clear.',
  warm: 'Use a warm, empathetic tone. Be genuinely human and caring while staying professional.',
  direct: 'Be straightforward and concise. Respect the reader\'s time while remaining kind.',
}

const stageGuidance: Record<string, string> = {
  finalist: `This candidate made it to final rounds. They invested significant time and emotional energy.
- Express genuine gratitude for their commitment
- Make it clear this was a difficult decision
- Strongly encourage future applications
- Offer to stay in touch professionally`,

  interviewed: `This candidate completed at least one interview. They prepared and showed up.
- Thank them for the time spent interviewing
- Acknowledge the effort they put in
- Keep the door open for future opportunities`,

  screened: `This candidate had initial screening but didn't advance to full interviews.
- Acknowledge the screening conversation
- Keep the tone friendly and encouraging
- Encourage them to apply for other roles`,

  applied: `This candidate applied but had no direct conversation with anyone.
- Be professional and respectful of their time
- Acknowledge the competitive nature of the role
- Keep it brief but warm`,

  unknown: `The stage for this candidate is unclear.
- Be honest about high application volume
- Keep the tone warm but professional
- Don't overpromise about the level of review`,
}

function buildPrompt(
  candidate: Candidate,
  requisition: Requisition,
  settings: EmailGenerationSettings
): string {
  const stage = candidate.stage || 'unknown'
  const firstName = candidate.fullName.split(' ')[0]

  let feedbackSection = ''
  if (settings.includeFeedbackLink) {
    feedbackSection = `
Include a line inviting them to request feedback:
"If you'd like feedback on your candidacy, I'm happy to share my thoughts - just let me know: [FEEDBACK_LINK]"`
  }

  let talentPoolSection = ''
  if (settings.includeTalentPool) {
    talentPoolSection = `
Include a brief mention of their talent pool/future openings:
"We'd love to keep you in mind for future roles that might be a better fit. [TALENT_POOL_LINK]"`
  }

  return `You are writing a rejection email for a job candidate. Your goal is to be respectful, human, and honest while delivering difficult news.

CANDIDATE INFORMATION:
- Name: ${firstName} (full name: ${candidate.fullName})
- Position applied for: ${requisition.title}
- Department: ${requisition.department}
- Stage reached: ${stage}

COMPANY INFORMATION:
- Hiring Manager: ${requisition.hiringManager}
${requisition.recruiter ? `- Recruiter: ${requisition.recruiter}` : ''}

TONE: ${settings.tone}
${toneGuidance[settings.tone]}

STAGE-SPECIFIC GUIDANCE:
${stageGuidance[stage] || stageGuidance.unknown}

PRINCIPLES:
1. Honesty over theater - don't pretend more consideration happened than actually did
2. Stage-appropriate depth - more investment from the candidate means more personalization
3. Frame around the role/pool, not candidate shortcomings
4. Warm but not over-promising
5. 4-6 sentences in the body

REQUIREMENTS:
1. Write a clear, respectful subject line
2. Address the candidate by first name
3. Get to the point quickly - don't bury the news
4. Be genuine, not corporate template language
5. Sign off as the hiring team
${feedbackSection}
${talentPoolSection}

OUTPUT FORMAT:
Return the email in this exact format:
SUBJECT: [your subject line]

[email body]

Do not include any other text or explanation outside this format.`
}

function parseEmailResponse(response: string): GeneratedEmailContent | null {
  const subjectMatch = response.match(/SUBJECT:\s*(.+?)(?:\n|$)/i)
  if (!subjectMatch) return null

  const subject = subjectMatch[1].trim()
  const bodyStart = response.indexOf('\n', subjectMatch.index! + subjectMatch[0].length)
  const body = response.slice(bodyStart).trim()

  return { subject, body }
}

function generateMockEmail(
  candidate: Candidate,
  requisition: Requisition,
  settings: EmailGenerationSettings
): GeneratedEmailContent {
  const firstName = candidate.fullName.split(' ')[0]
  const stage = candidate.stage || 'unknown'

  const subjects: Record<string, string> = {
    finalist: `Thank you for interviewing with us, ${firstName}`,
    interviewed: `Update on your ${requisition.title} application`,
    screened: `Following up on your application`,
    applied: `Your application to ${requisition.department}`,
    unknown: `Your application to ${requisition.department}`,
  }

  const bodies: Record<string, string> = {
    finalist: `Hi ${firstName},

I wanted to personally reach out to thank you for the time and effort you put into interviewing with us for the ${requisition.title} role. Getting to know you through our conversations was genuinely enjoyable, and this decision was far from easy.

After much deliberation, we've decided to move forward with another candidate whose experience more closely matched some specific requirements we had. This doesn't diminish how impressed we were with you.

I'd genuinely encourage you to apply again when you see roles that interest you. Please don't hesitate to reach out if you'd like to discuss feedback or future opportunities.${settings.includeFeedbackLink ? '\n\nIf you\'d like feedback on your candidacy, I\'m happy to share my thoughts: [FEEDBACK_LINK]' : ''}${settings.includeTalentPool ? '\n\nWe\'d love to keep you in mind for future roles: [TALENT_POOL_LINK]' : ''}

Warm regards,
The Hiring Team`,

    interviewed: `Hi ${firstName},

Thank you for taking the time to interview with us for the ${requisition.title} position. I appreciated the opportunity to learn more about your background and experience.

After careful consideration, we've decided to proceed with other candidates whose qualifications more closely align with our current needs. This was a competitive process with many strong applicants.

I encourage you to keep an eye on our careers page for future opportunities that might be a good fit.${settings.includeFeedbackLink ? '\n\nIf you\'d like any feedback, I\'m happy to share: [FEEDBACK_LINK]' : ''}${settings.includeTalentPool ? '\n\nWe\'d love to keep you in mind for future roles: [TALENT_POOL_LINK]' : ''}

Best regards,
The Hiring Team`,

    screened: `Hi ${firstName},

Thank you for speaking with us about the ${requisition.title} role. I enjoyed our conversation and appreciated learning about your background.

After reviewing all candidates, we've decided to move forward with applicants whose experience is a closer match for this particular role. I hope you won't be discouraged - finding the right fit is a two-way street.${settings.includeFeedbackLink ? '\n\nIf you\'d like feedback, feel free to let us know: [FEEDBACK_LINK]' : ''}${settings.includeTalentPool ? '\n\nWe\'d love to keep you in mind for future openings: [TALENT_POOL_LINK]' : ''}

Best,
The Hiring Team`,

    applied: `Hi ${firstName},

Thank you for your interest in the ${requisition.title} role and for taking the time to apply.

We've reviewed your application and, while we were impressed with your background, we've decided to move forward with candidates whose experience more closely matches our current needs.

We encourage you to apply for future openings that match your qualifications.${settings.includeFeedbackLink ? '\n\nIf you\'d like any feedback, we\'re happy to share: [FEEDBACK_LINK]' : ''}${settings.includeTalentPool ? '\n\nWe\'d love to keep you in mind for future roles: [TALENT_POOL_LINK]' : ''}

Best regards,
The Hiring Team`,

    unknown: `Hi ${firstName},

Thank you for your interest in the ${requisition.title} role and for taking the time to apply.

We received a high volume of applications for this position and, after careful review, we've decided to move forward with other candidates at this time.

We wish you the best in your job search.${settings.includeFeedbackLink ? '\n\nIf you\'d like any feedback, feel free to reach out: [FEEDBACK_LINK]' : ''}${settings.includeTalentPool ? '\n\nWe\'d love to keep you in mind for future roles: [TALENT_POOL_LINK]' : ''}

Best regards,
The Hiring Team`,
  }

  return {
    subject: subjects[stage] || subjects.unknown,
    body: bodies[stage] || bodies.unknown,
  }
}

export async function generateEmail(
  candidate: Candidate,
  requisition: Requisition,
  settings: EmailGenerationSettings
): Promise<GeneratedEmailContent> {
  if (!process.env.ANTHROPIC_API_KEY) {
    return generateMockEmail(candidate, requisition, settings)
  }

  const anthropic = new Anthropic({
    apiKey: process.env.ANTHROPIC_API_KEY,
  })

  const prompt = buildPrompt(candidate, requisition, settings)

  const message = await anthropic.messages.create({
    model: 'claude-sonnet-4-5-20250929',
    max_tokens: 1024,
    messages: [{ role: 'user', content: prompt }],
  })

  const content = message.content[0]
  if (content.type !== 'text') {
    throw new Error('Unexpected response type from AI')
  }

  const parsed = parseEmailResponse(content.text)
  if (!parsed) {
    throw new Error('Failed to parse AI response')
  }

  return parsed
}
