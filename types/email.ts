import { CandidateStage } from './candidate'

export type EmailStatus = 'pending' | 'approved' | 'edited' | 'skipped' | 'sent' | 'failed'

export interface GeneratedEmail {
  id: string
  candidateId: string
  candidateName: string
  candidateEmail: string
  position: string
  stage: CandidateStage
  subject: string
  body: string
  status: EmailStatus
  editedBody?: string
  feedbackLink?: string
  surveyLink?: string
}

export interface EmailSettings {
  orgName: string
  senderName: string
  senderTitle?: string
  replyTo: string
  careersUrl?: string
  includeFeedbackLink: boolean
  includeSurveyLink: boolean
}

export interface SendResult {
  emailId: string
  success: boolean
  error?: string
  messageId?: string
}
