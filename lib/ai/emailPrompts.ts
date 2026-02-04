import { CandidateStage } from '@/types/candidate'

export interface EmailPromptContext {
  candidateName: string
  position: string
  stage: CandidateStage
  orgName: string
  senderName: string
  senderTitle?: string
  careersUrl?: string
  note?: string
  includeFeedbackLink: boolean
  includeSurveyLink: boolean
}

export function getStageGuidance(stage: CandidateStage): string {
  const guidance: Record<CandidateStage, string> = {
    finalist: `This candidate made it to the final rounds. They invested significant time and emotional energy.
- Express genuine gratitude for their commitment through the entire process
- Be specific about what impressed you (use the note if provided)
- Make it clear this was a difficult decision
- Strongly encourage them to apply for future roles
- Offer to stay in touch professionally`,

    interviewed: `This candidate completed at least one interview. They prepared and showed up.
- Thank them for the time spent interviewing
- Reference that they went through the interview process
- Acknowledge the effort they put in
- Keep the door open for future opportunities`,

    screened: `This candidate had initial screening but didn't advance to full interviews.
- Acknowledge the screening conversation
- Keep the tone friendly and encouraging
- Be honest but not overly detailed about the decision
- Encourage them to apply for other roles that might be a better fit`,

    applied: `This candidate applied but had no direct conversation with anyone.
- Be professional and respectful of their time
- Acknowledge the competitive nature of the role
- Keep it brief but warm
- Offer feedback opportunity as a way to provide value`,

    unknown: `The stage for this candidate is unclear.
- Be honest about high application volume
- Keep the tone warm but professional
- Don't overpromise about the level of review their application received
- Still offer the feedback opportunity`
  }

  return guidance[stage]
}

export function generateEmailPrompt(context: EmailPromptContext): string {
  const stageGuidance = getStageGuidance(context.stage)

  let feedbackSection = ''
  if (context.includeFeedbackLink) {
    feedbackSection = `
Include a line inviting them to request feedback if they'd like it, something like:
"If you'd like any feedback on your candidacy, I'm happy to share my thoughts - just click here to let me know what would be most helpful: [FEEDBACK_LINK]"
`
  }

  let surveySection = ''
  if (context.includeSurveyLink) {
    surveySection = `
At the end, include a brief line asking for their anonymous feedback on the hiring process:
"We're always trying to improve our hiring process. If you have a moment, we'd appreciate your anonymous feedback: [SURVEY_LINK]"
`
  }

  let noteSection = ''
  if (context.note) {
    noteSection = `
Recruiter's personal note about this candidate (use this to personalize the message):
"${context.note}"
`
  }

  return `You are writing a rejection email for a job candidate. Your goal is to be respectful, warm, and human while delivering difficult news. Never be cold, generic, or dismissive.

CANDIDATE INFORMATION:
- Name: ${context.candidateName}
- Position applied for: ${context.position}
- Stage reached: ${context.stage}

COMPANY INFORMATION:
- Organization: ${context.orgName}
- Sender name: ${context.senderName}
${context.senderTitle ? `- Sender title: ${context.senderTitle}` : ''}
${context.careersUrl ? `- Careers page: ${context.careersUrl}` : ''}

STAGE-SPECIFIC GUIDANCE:
${stageGuidance}
${noteSection}

REQUIREMENTS:
1. Write a subject line that is respectful and clear (not clickbait, not "Update on your application")
2. Address the candidate by their first name
3. Get to the point quickly - don't make them read three paragraphs before learning the outcome
4. Be genuine, not corporate. Write like a real person, not a template.
5. Keep the email concise - ideally 3-4 short paragraphs max
6. Sign off with the sender's name
${feedbackSection}
${surveySection}

OUTPUT FORMAT:
Return the email in this exact format:
SUBJECT: [your subject line]

[email body]

Do not include any other text or explanation outside this format.`
}
