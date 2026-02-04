import { Badge } from '@/components/ui/Badge'
import { CandidateStage } from '@/types/candidate'
import { getStageLabel } from '@/lib/stages'

interface StageBadgeProps {
  stage: CandidateStage
  className?: string
}

export function StageBadge({ stage, className }: StageBadgeProps) {
  return (
    <Badge variant={stage} className={className}>
      {getStageLabel(stage)}
    </Badge>
  )
}
