import { CandidateStage } from '@/types/candidate'

// Map common ATS status values to our standardized stages
const FINALIST_PATTERNS = [
  'finalist', 'final round', 'final interview', 'offer declined', 'offer rejected',
  'final stage', 'executive interview', 'panel interview', 'final consideration',
  'onsite', 'on-site', 'reference check', 'background check'
]

const INTERVIEWED_PATTERNS = [
  'interviewed', 'interview completed', 'interview done', 'phone screen completed',
  'technical interview', 'hiring manager interview', 'second interview',
  'video interview', 'in-person interview', 'interview stage', 'post-interview'
]

const SCREENED_PATTERNS = [
  'screened', 'phone screen', 'screening', 'initial screen', 'recruiter screen',
  'hr screen', 'screening call', 'intro call', 'preliminary review',
  'qualified', 'shortlisted', 'screening complete'
]

const APPLIED_PATTERNS = [
  'applied', 'new', 'received', 'submitted', 'application received',
  'new applicant', 'pending review', 'under review', 'in review',
  'to be reviewed', 'unreviewed', 'incoming'
]

const REJECTED_PATTERNS = [
  'rejected', 'declined', 'not selected', 'not moving forward', 'closed',
  'no longer in consideration', 'disqualified', 'withdrawn', 'archived',
  'not a fit', 'position filled', 'unsuccessful'
]

function normalizeStatus(status: string): string {
  return status.toLowerCase().trim()
}

function matchesPatterns(status: string, patterns: string[]): boolean {
  const normalized = normalizeStatus(status)
  return patterns.some(pattern => {
    const normalizedPattern = pattern.toLowerCase()
    return normalized === normalizedPattern ||
           normalized.includes(normalizedPattern) ||
           normalizedPattern.includes(normalized)
  })
}

export function detectStage(status: string | undefined): CandidateStage {
  if (!status) {
    return 'unknown'
  }

  // First check if this is a rejected/closed status (indicates they need notification)
  if (matchesPatterns(status, REJECTED_PATTERNS)) {
    // If rejected, try to determine what stage they reached before rejection
    // Look for stage indicators in the status
    if (matchesPatterns(status, FINALIST_PATTERNS)) {
      return 'finalist'
    }
    if (matchesPatterns(status, INTERVIEWED_PATTERNS)) {
      return 'interviewed'
    }
    if (matchesPatterns(status, SCREENED_PATTERNS)) {
      return 'screened'
    }
    // Default to applied if just "rejected" without stage context
    return 'applied'
  }

  // Check stages in order of specificity
  if (matchesPatterns(status, FINALIST_PATTERNS)) {
    return 'finalist'
  }

  if (matchesPatterns(status, INTERVIEWED_PATTERNS)) {
    return 'interviewed'
  }

  if (matchesPatterns(status, SCREENED_PATTERNS)) {
    return 'screened'
  }

  if (matchesPatterns(status, APPLIED_PATTERNS)) {
    return 'applied'
  }

  return 'unknown'
}

export function getStageLabel(stage: CandidateStage): string {
  const labels: Record<CandidateStage, string> = {
    finalist: 'Finalist',
    interviewed: 'Interviewed',
    screened: 'Screened',
    applied: 'Applied',
    unknown: 'Unknown Stage'
  }
  return labels[stage]
}

export function getStagePriority(stage: CandidateStage): number {
  // Higher number = higher priority (should be contacted first)
  const priorities: Record<CandidateStage, number> = {
    finalist: 5,
    interviewed: 4,
    screened: 3,
    applied: 2,
    unknown: 1
  }
  return priorities[stage]
}

export function getStageDescription(stage: CandidateStage): string {
  const descriptions: Record<CandidateStage, string> = {
    finalist: 'Made it to final rounds - deserves a warm, grateful message',
    interviewed: 'Completed interviews - personalize with interview context',
    screened: 'Had initial screening - acknowledge the conversation',
    applied: 'Applied but no direct contact - professional and encouraging',
    unknown: 'Stage unclear - honest about volume, offer feedback'
  }
  return descriptions[stage]
}
