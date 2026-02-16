import {
  pgTable,
  serial,
  text,
  timestamp,
  integer,
  boolean,
} from 'drizzle-orm/pg-core'
import { relations } from 'drizzle-orm'

// ─── Requisitions ───────────────────────────────────────────────────────────
export const requisitions = pgTable('requisitions', {
  id: serial('id').primaryKey(),
  reqNumber: text('req_number').unique().notNull(),
  title: text('title').notNull(),
  department: text('department').notNull(),
  hiringManager: text('hiring_manager').notNull(),
  hiringManagerEmail: text('hiring_manager_email'),
  recruiter: text('recruiter'),
  recruiterEmail: text('recruiter_email'),
  businessJustification: text('business_justification'),
  postedDate: text('posted_date').notNull(),
  status: text('status').default('Open').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
})

export const requisitionsRelations = relations(requisitions, ({ many }) => ({
  candidates: many(candidates),
  emails: many(emails),
}))

// ─── Candidates ─────────────────────────────────────────────────────────────
export const candidates = pgTable('candidates', {
  id: serial('id').primaryKey(),
  requisitionId: integer('requisition_id')
    .references(() => requisitions.id, { onDelete: 'cascade' })
    .notNull(),
  fullName: text('full_name').notNull(),
  email: text('email').notNull(),
  candidateType: text('candidate_type'),
  applicationId: text('application_id'),
  appliedDate: text('applied_date'),
  currentState: text('current_state'),
  currentPhase: text('current_phase'),
  stage: text('stage', {
    enum: ['finalist', 'interviewed', 'screened', 'applied', 'unknown'],
  })
    .default('unknown')
    .notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
})

export const candidatesRelations = relations(candidates, ({ one, many }) => ({
  requisition: one(requisitions, {
    fields: [candidates.requisitionId],
    references: [requisitions.id],
  }),
  emails: many(emails),
  feedbackResponses: many(feedbackResponses),
}))

// ─── Emails ─────────────────────────────────────────────────────────────────
export const emails = pgTable('emails', {
  id: serial('id').primaryKey(),
  candidateId: integer('candidate_id')
    .references(() => candidates.id, { onDelete: 'cascade' })
    .notNull(),
  requisitionId: integer('requisition_id')
    .references(() => requisitions.id, { onDelete: 'cascade' })
    .notNull(),
  subject: text('subject').notNull(),
  body: text('body').notNull(),
  tone: text('tone').default('professional').notNull(),
  includeFeedbackLink: boolean('include_feedback_link').default(true).notNull(),
  includeTalentPool: boolean('include_talent_pool').default(true).notNull(),
  status: text('status', {
    enum: ['draft', 'sent', 'failed'],
  })
    .default('draft')
    .notNull(),
  sentAt: timestamp('sent_at'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
})

export const emailsRelations = relations(emails, ({ one, many }) => ({
  candidate: one(candidates, {
    fields: [emails.candidateId],
    references: [candidates.id],
  }),
  requisition: one(requisitions, {
    fields: [emails.requisitionId],
    references: [requisitions.id],
  }),
  feedbackResponses: many(feedbackResponses),
}))

// ─── Feedback Responses (new, requisition-centric) ──────────────────────────
export const feedbackResponses = pgTable('feedback_responses_v2', {
  id: serial('id').primaryKey(),
  emailId: integer('email_id')
    .references(() => emails.id, { onDelete: 'cascade' })
    .notNull(),
  candidateId: integer('candidate_id')
    .references(() => candidates.id, { onDelete: 'cascade' })
    .notNull(),
  questionType: text('question_type').notNull(),
  questionText: text('question_text').notNull(),
  draftResponse: text('draft_response'),
  finalResponse: text('final_response'),
  responseSentAt: timestamp('response_sent_at'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
})

export const feedbackResponsesRelations = relations(
  feedbackResponses,
  ({ one }) => ({
    email: one(emails, {
      fields: [feedbackResponses.emailId],
      references: [emails.id],
    }),
    candidate: one(candidates, {
      fields: [feedbackResponses.candidateId],
      references: [candidates.id],
    }),
  })
)

// ─── Type exports ───────────────────────────────────────────────────────────
export type Requisition = typeof requisitions.$inferSelect
export type NewRequisition = typeof requisitions.$inferInsert
export type Candidate = typeof candidates.$inferSelect
export type NewCandidate = typeof candidates.$inferInsert
export type Email = typeof emails.$inferSelect
export type NewEmail = typeof emails.$inferInsert
export type FeedbackResponse = typeof feedbackResponses.$inferSelect
export type NewFeedbackResponse = typeof feedbackResponses.$inferInsert
