import { neon } from '@neondatabase/serverless'
import { drizzle } from 'drizzle-orm/neon-http'
import { requisitions, candidates, emails } from './schema'
import * as dotenv from 'dotenv'

dotenv.config({ path: '.env.local' })
dotenv.config()

async function seed() {
  const sql = neon(process.env.DATABASE_URL!)
  const db = drizzle(sql)

  console.log('Seeding database...')

  // Clear existing data (in reverse FK order)
  await db.delete(emails)
  await db.delete(candidates)
  await db.delete(requisitions)

  // ─── Requisition 1: Senior Software Engineer ────────────────────────
  const [req1] = await db
    .insert(requisitions)
    .values({
      reqNumber: 'REQ-2024-0142',
      title: 'Senior Software Engineer',
      department: 'Engineering',
      hiringManager: 'Sarah Chen',
      recruiter: 'Mike Johnson',
      businessJustification: 'Backfill for team lead transition',
      postedDate: '2024-11-15',
      status: 'Open',
    })
    .returning()

  const req1Candidates = await db
    .insert(candidates)
    .values([
      {
        requisitionId: req1.id,
        fullName: 'James Morrison',
        email: 'james.morrison@email.com',
        candidateType: 'External',
        applicationId: 'APP-10231',
        appliedDate: '2024-11-20',
        currentState: 'Rejected',
        currentPhase: 'Offer',
        stage: 'finalist' as const,
      },
      {
        requisitionId: req1.id,
        fullName: 'Priya Sharma',
        email: 'priya.sharma@email.com',
        candidateType: 'External',
        applicationId: 'APP-10232',
        appliedDate: '2024-11-22',
        currentState: 'Rejected',
        currentPhase: 'Interview',
        stage: 'interviewed' as const,
      },
      {
        requisitionId: req1.id,
        fullName: 'Alex Kim',
        email: 'alex.kim@email.com',
        candidateType: 'External',
        applicationId: 'APP-10233',
        appliedDate: '2024-11-25',
        currentState: 'Rejected',
        currentPhase: 'Interview',
        stage: 'interviewed' as const,
      },
      {
        requisitionId: req1.id,
        fullName: 'Maria Gonzalez',
        email: 'maria.gonzalez@email.com',
        candidateType: 'Internal',
        applicationId: 'APP-10234',
        appliedDate: '2024-12-01',
        currentState: 'Rejected',
        currentPhase: 'Screen',
        stage: 'screened' as const,
      },
      {
        requisitionId: req1.id,
        fullName: 'Daniel Park',
        email: 'daniel.park@email.com',
        candidateType: 'External',
        applicationId: 'APP-10235',
        appliedDate: '2024-12-05',
        currentState: 'Rejected',
        currentPhase: 'New',
        stage: 'applied' as const,
      },
      {
        requisitionId: req1.id,
        fullName: 'Rachel Thompson',
        email: 'rachel.thompson@email.com',
        candidateType: 'External',
        applicationId: 'APP-10236',
        appliedDate: '2024-12-08',
        currentState: 'Rejected',
        currentPhase: 'New',
        stage: 'applied' as const,
      },
    ])
    .returning()

  // Add some sent emails for req1
  await db.insert(emails).values([
    {
      candidateId: req1Candidates[0].id,
      requisitionId: req1.id,
      subject: 'Thank you for interviewing with us, James',
      body: 'Hi James,\n\nI wanted to personally thank you for the time and effort you invested in interviewing with us for the Senior Software Engineer role...',
      tone: 'warm',
      status: 'sent' as const,
      sentAt: new Date('2024-12-10'),
    },
    {
      candidateId: req1Candidates[1].id,
      requisitionId: req1.id,
      subject: 'Your application to our Engineering team',
      body: 'Hi Priya,\n\nThank you for taking the time to interview with our team for the Senior Software Engineer position...',
      tone: 'professional',
      status: 'sent' as const,
      sentAt: new Date('2024-12-10'),
    },
  ])

  // ─── Requisition 2: Director of Marketing ──────────────────────────
  const [req2] = await db
    .insert(requisitions)
    .values({
      reqNumber: 'REQ-2024-0156',
      title: 'Director of Marketing',
      department: 'Marketing',
      hiringManager: 'Tom Richards',
      recruiter: 'Lisa Wong',
      businessJustification: 'New position for brand expansion',
      postedDate: '2024-12-01',
      status: 'Open',
    })
    .returning()

  const req2Candidates = await db
    .insert(candidates)
    .values([
      {
        requisitionId: req2.id,
        fullName: 'Emily Watson',
        email: 'emily.watson@email.com',
        candidateType: 'External',
        applicationId: 'APP-10301',
        appliedDate: '2024-12-05',
        currentState: 'Rejected',
        currentPhase: 'Offer',
        stage: 'finalist' as const,
      },
      {
        requisitionId: req2.id,
        fullName: 'Marcus Johnson',
        email: 'marcus.johnson@email.com',
        candidateType: 'External',
        applicationId: 'APP-10302',
        appliedDate: '2024-12-07',
        currentState: 'Rejected',
        currentPhase: 'Interview',
        stage: 'interviewed' as const,
      },
      {
        requisitionId: req2.id,
        fullName: 'Sophie Chen',
        email: 'sophie.chen@email.com',
        candidateType: 'External',
        applicationId: 'APP-10303',
        appliedDate: '2024-12-10',
        currentState: 'Rejected',
        currentPhase: 'Screen',
        stage: 'screened' as const,
      },
      {
        requisitionId: req2.id,
        fullName: 'David Okafor',
        email: 'david.okafor@email.com',
        candidateType: 'External',
        applicationId: 'APP-10304',
        appliedDate: '2024-12-12',
        currentState: 'Rejected',
        currentPhase: 'New',
        stage: 'applied' as const,
      },
      {
        requisitionId: req2.id,
        fullName: 'Jennifer Lee',
        email: 'jennifer.lee@email.com',
        candidateType: 'Internal',
        applicationId: 'APP-10305',
        appliedDate: '2024-12-14',
        currentState: 'Rejected',
        currentPhase: 'New',
        stage: 'applied' as const,
      },
    ])
    .returning()

  // One sent email for req2
  await db.insert(emails).values({
    candidateId: req2Candidates[0].id,
    requisitionId: req2.id,
    subject: 'Thank you for your time, Emily',
    body: 'Hi Emily,\n\nI wanted to personally reach out regarding your candidacy for the Director of Marketing role...',
    tone: 'warm',
    status: 'sent' as const,
    sentAt: new Date('2024-12-15'),
  })

  // ─── Requisition 3: Data Analyst II ────────────────────────────────
  const [req3] = await db
    .insert(requisitions)
    .values({
      reqNumber: 'REQ-2025-0003',
      title: 'Data Analyst II',
      department: 'Data & Analytics',
      hiringManager: 'Karen Wu',
      recruiter: 'Mike Johnson',
      businessJustification: 'Growth hire for new analytics team',
      postedDate: '2025-01-05',
      status: 'Open',
    })
    .returning()

  await db.insert(candidates).values([
    {
      requisitionId: req3.id,
      fullName: 'Chris Taylor',
      email: 'chris.taylor@email.com',
      candidateType: 'External',
      applicationId: 'APP-10401',
      appliedDate: '2025-01-08',
      currentState: 'Rejected',
      currentPhase: 'Interview',
      stage: 'interviewed' as const,
    },
    {
      requisitionId: req3.id,
      fullName: 'Aisha Patel',
      email: 'aisha.patel@email.com',
      candidateType: 'External',
      applicationId: 'APP-10402',
      appliedDate: '2025-01-10',
      currentState: 'Rejected',
      currentPhase: 'Screen',
      stage: 'screened' as const,
    },
    {
      requisitionId: req3.id,
      fullName: 'Ryan O\'Brien',
      email: 'ryan.obrien@email.com',
      candidateType: 'External',
      applicationId: 'APP-10403',
      appliedDate: '2025-01-12',
      currentState: 'Rejected',
      currentPhase: 'Screen',
      stage: 'screened' as const,
    },
    {
      requisitionId: req3.id,
      fullName: 'Nina Rodriguez',
      email: 'nina.rodriguez@email.com',
      candidateType: 'Internal',
      applicationId: 'APP-10404',
      appliedDate: '2025-01-14',
      currentState: 'Rejected',
      currentPhase: 'New',
      stage: 'applied' as const,
    },
    {
      requisitionId: req3.id,
      fullName: 'Thomas Wright',
      email: 'thomas.wright@email.com',
      candidateType: 'External',
      applicationId: 'APP-10405',
      appliedDate: '2025-01-15',
      currentState: 'Rejected',
      currentPhase: 'New',
      stage: 'applied' as const,
    },
    {
      requisitionId: req3.id,
      fullName: 'Michelle Huang',
      email: 'michelle.huang@email.com',
      candidateType: 'External',
      applicationId: 'APP-10406',
      appliedDate: '2025-01-16',
      currentState: 'Rejected',
      currentPhase: 'New',
      stage: 'applied' as const,
    },
    {
      requisitionId: req3.id,
      fullName: 'Brian Foster',
      email: 'brian.foster@email.com',
      candidateType: 'External',
      applicationId: 'APP-10407',
      appliedDate: '2025-01-17',
      currentState: 'Rejected',
      currentPhase: 'New',
      stage: 'applied' as const,
    },
  ])

  // ─── Requisition 4: HR Business Partner ────────────────────────────
  const [req4] = await db
    .insert(requisitions)
    .values({
      reqNumber: 'REQ-2025-0011',
      title: 'HR Business Partner',
      department: 'Human Resources',
      hiringManager: 'Amanda Foster',
      recruiter: 'Lisa Wong',
      businessJustification: 'Replacement for retiring HRBP',
      postedDate: '2025-01-20',
      status: 'Open',
    })
    .returning()

  await db.insert(candidates).values([
    {
      requisitionId: req4.id,
      fullName: 'Laura Bennett',
      email: 'laura.bennett@email.com',
      candidateType: 'External',
      applicationId: 'APP-10501',
      appliedDate: '2025-01-22',
      currentState: 'Rejected',
      currentPhase: 'Offer',
      stage: 'finalist' as const,
    },
    {
      requisitionId: req4.id,
      fullName: 'Kevin Nguyen',
      email: 'kevin.nguyen@email.com',
      candidateType: 'External',
      applicationId: 'APP-10502',
      appliedDate: '2025-01-24',
      currentState: 'Rejected',
      currentPhase: 'Interview',
      stage: 'interviewed' as const,
    },
    {
      requisitionId: req4.id,
      fullName: 'Sarah Adams',
      email: 'sarah.adams@email.com',
      candidateType: 'Internal',
      applicationId: 'APP-10503',
      appliedDate: '2025-01-26',
      currentState: 'Rejected',
      currentPhase: 'Interview',
      stage: 'interviewed' as const,
    },
    {
      requisitionId: req4.id,
      fullName: 'Michael Torres',
      email: 'michael.torres@email.com',
      candidateType: 'External',
      applicationId: 'APP-10504',
      appliedDate: '2025-01-28',
      currentState: 'Rejected',
      currentPhase: 'Screen',
      stage: 'screened' as const,
    },
    {
      requisitionId: req4.id,
      fullName: 'Jessica Pham',
      email: 'jessica.pham@email.com',
      candidateType: 'External',
      applicationId: 'APP-10505',
      appliedDate: '2025-01-30',
      currentState: 'Rejected',
      currentPhase: 'New',
      stage: 'applied' as const,
    },
  ])

  console.log('Seed complete!')
  console.log('  - 4 requisitions created')
  console.log('  - 23 candidates created')
  console.log('  - 3 sent emails created')
}

seed().catch((err) => {
  console.error('Seed failed:', err)
  process.exit(1)
})
