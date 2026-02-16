type Stage = 'finalist' | 'interviewed' | 'screened' | 'applied' | 'unknown'

const stageStyles: Record<Stage, string> = {
  finalist: 'bg-[#FEF2F2] border-[#F87171] text-[#B91C1C]',
  interviewed: 'bg-[#FFF7ED] border-[#FDBA74] text-[#C2571F]',
  screened: 'bg-[#EFF6FF] border-[#93C5FD] text-[#1D4ED8]',
  applied: 'bg-[#F0FDF4] border-[#86EFAC] text-[#15803D]',
  unknown: 'bg-[#F9FAFB] border-[#D1D5DB] text-[#6B7280]',
}

const stageLabels: Record<Stage, string> = {
  finalist: 'Finalist',
  interviewed: 'Interviewed',
  screened: 'Screened',
  applied: 'Applied',
  unknown: 'Unknown',
}

interface StageBadgeProps {
  stage: Stage
  className?: string
}

export function StageBadge({ stage, className = '' }: StageBadgeProps) {
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${stageStyles[stage]} ${className}`}
    >
      {stageLabels[stage]}
    </span>
  )
}
