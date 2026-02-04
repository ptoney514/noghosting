export type CandidateStage = 'finalist' | 'interviewed' | 'screened' | 'applied' | 'unknown'

export interface Candidate {
  id: string
  name: string
  email: string
  position: string
  stage: CandidateStage
  status?: string // Original ATS status
  appliedDate?: Date
  daysWaiting?: number
  note?: string // Recruiter note for AI context
}

export interface CandidateGroup {
  position: string
  candidates: Candidate[]
}

export interface ColumnMapping {
  name: string | null
  email: string | null
  position: string | null
  status: string | null
  appliedDate: string | null
}

export interface ParsedData {
  headers: string[]
  rows: Record<string, string>[]
}
