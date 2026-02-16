type EmailStatus = 'draft' | 'sent' | 'failed' | 'unsent'

const statusStyles: Record<EmailStatus, string> = {
  draft: 'bg-gray-100 border-gray-300 text-gray-600',
  sent: 'bg-green-50 border-green-300 text-green-700',
  failed: 'bg-red-50 border-red-300 text-red-700',
  unsent: 'bg-white border-gray-200 text-gray-400 border-dashed',
}

const statusLabels: Record<EmailStatus, string> = {
  draft: 'Draft',
  sent: 'Sent',
  failed: 'Failed',
  unsent: 'Not sent',
}

interface EmailStatusBadgeProps {
  status: EmailStatus
  className?: string
}

export function EmailStatusBadge({ status, className = '' }: EmailStatusBadgeProps) {
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${statusStyles[status]} ${className}`}
    >
      {statusLabels[status]}
    </span>
  )
}
