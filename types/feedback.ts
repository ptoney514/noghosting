export type FeedbackQuestionType =
  | 'understand_role'
  | 'materials_feedback'
  | 'other_opportunities'
  | 'something_else'

export type FeedbackStatus = 'pending' | 'responded'

export interface FeedbackRequest {
  id: string
  token: string
  candidateName: string
  candidateEmail: string
  position: string
  questionType: FeedbackQuestionType
  questionText?: string // For "something else" type
  context?: string
  status: FeedbackStatus
  createdAt: Date
  respondedAt?: Date
}

export interface FeedbackResponse {
  id: string
  requestId: string
  responseText: string
  sentAt: Date
}

export interface SurveyResponse {
  id: string
  orgId: string
  position?: string
  experienceRating: number // 1-5
  communicationRating: number // 1-5
  informedStatus: 'yes' | 'somewhat' | 'no'
  comments?: string
  createdAt: Date
}

export interface SurveyAggregates {
  totalResponses: number
  avgExperienceRating: number
  avgCommunicationRating: number
  informedBreakdown: {
    yes: number
    somewhat: number
    no: number
  }
}

export const FEEDBACK_QUESTIONS: Record<FeedbackQuestionType, string> = {
  understand_role: 'I\'d love to better understand what you were looking for in this role',
  materials_feedback: 'Could you share any feedback on my application materials?',
  other_opportunities: 'Are there other opportunities I might be a better fit for?',
  something_else: 'I have a different question',
}
