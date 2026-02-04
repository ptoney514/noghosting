import { Candidate } from '@/types/candidate'
import { EmailSettings, GeneratedEmail } from '@/types/email'
import { generateEmailPrompt, EmailPromptContext } from './emailPrompts'
import { nanoid } from 'nanoid'

interface GenerateEmailsRequest {
  candidates: Candidate[]
  settings: EmailSettings
}

interface GenerateEmailsResponse {
  emails: GeneratedEmail[]
  errors: { candidateId: string; error: string }[]
}

// Parse the AI response to extract subject and body
function parseEmailResponse(response: string): { subject: string; body: string } | null {
  const subjectMatch = response.match(/SUBJECT:\s*(.+?)(?:\n|$)/i)
  if (!subjectMatch) return null

  const subject = subjectMatch[1].trim()
  const bodyStart = response.indexOf('\n', subjectMatch.index! + subjectMatch[0].length)
  const body = response.slice(bodyStart).trim()

  return { subject, body }
}

// Get first name from full name
function getFirstName(fullName: string): string {
  return fullName.split(' ')[0] || fullName
}

export async function generateEmails(
  request: GenerateEmailsRequest
): Promise<GenerateEmailsResponse> {
  const emails: GeneratedEmail[] = []
  const errors: { candidateId: string; error: string }[] = []

  // Process candidates in batches to avoid rate limits
  const batchSize = 5
  for (let i = 0; i < request.candidates.length; i += batchSize) {
    const batch = request.candidates.slice(i, i + batchSize)

    // Process batch in parallel
    const results = await Promise.allSettled(
      batch.map(async (candidate) => {
        const context: EmailPromptContext = {
          candidateName: getFirstName(candidate.name),
          position: candidate.position,
          stage: candidate.stage,
          orgName: request.settings.orgName,
          senderName: request.settings.senderName,
          senderTitle: request.settings.senderTitle,
          careersUrl: request.settings.careersUrl,
          note: candidate.note,
          includeFeedbackLink: request.settings.includeFeedbackLink,
          includeSurveyLink: request.settings.includeSurveyLink
        }

        const prompt = generateEmailPrompt(context)

        // Call our API route
        const response = await fetch('/api/generate-emails', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ prompt })
        })

        if (!response.ok) {
          const error = await response.text()
          throw new Error(error || 'Failed to generate email')
        }

        const data = await response.json()
        const parsed = parseEmailResponse(data.content)

        if (!parsed) {
          throw new Error('Failed to parse AI response')
        }

        const email: GeneratedEmail = {
          id: nanoid(),
          candidateId: candidate.id,
          candidateName: candidate.name,
          candidateEmail: candidate.email,
          position: candidate.position,
          stage: candidate.stage,
          subject: parsed.subject,
          body: parsed.body,
          status: 'pending',
          feedbackLink: request.settings.includeFeedbackLink ? '[FEEDBACK_LINK]' : undefined,
          surveyLink: request.settings.includeSurveyLink ? '[SURVEY_LINK]' : undefined
        }

        return { candidate, email }
      })
    )

    // Process results
    for (const result of results) {
      if (result.status === 'fulfilled') {
        emails.push(result.value.email)
      } else {
        // Find which candidate failed
        const index = results.indexOf(result)
        const candidate = batch[index]
        errors.push({
          candidateId: candidate.id,
          error: result.reason?.message || 'Unknown error'
        })
      }
    }

    // Small delay between batches to avoid rate limits
    if (i + batchSize < request.candidates.length) {
      await new Promise(resolve => setTimeout(resolve, 500))
    }
  }

  return { emails, errors }
}
