import Link from 'next/link'

interface RequisitionCardProps {
  id: number
  reqNumber: string
  title: string
  department: string
  hiringManager: string
  postedDate: string
  candidateCount: number
  sentCount: number
  pendingCount: number
}

export function RequisitionCard({
  id,
  reqNumber,
  title,
  department,
  hiringManager,
  postedDate,
  candidateCount,
  sentCount,
  pendingCount,
}: RequisitionCardProps) {
  const total = sentCount + pendingCount
  const percentage = total > 0 ? Math.round((sentCount / total) * 100) : 0
  const isComplete = total > 0 && percentage === 100

  return (
    <Link
      href={`/dashboard/${id}`}
      className="block bg-white dark:bg-gray-900 rounded-xl border border-gray-100 dark:border-gray-800 shadow-sm p-5 hover:border-brand hover:shadow-md transition-all"
    >
      <div className="flex items-start justify-between mb-3">
        <div className="min-w-0">
          <h3 className="font-serif text-[17px] font-bold text-navy dark:text-gray-100 truncate">
            {title}
          </h3>
          <p className="font-mono text-[12px] text-navy-400 dark:text-gray-500 mt-0.5">
            {reqNumber}
          </p>
        </div>
        <span className="text-[24px] font-bold text-navy dark:text-gray-100 ml-4 shrink-0">
          {candidateCount}
        </span>
      </div>

      <p className="text-[13px] text-navy-500 dark:text-gray-400 mb-4">
        {department} &middot; {hiringManager} &middot; {postedDate}
      </p>

      {/* Progress bar */}
      <div className="mb-2">
        <div className="w-full h-[6px] bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-300 ${
              isComplete ? 'bg-green' : 'bg-brand'
            }`}
            style={{ width: `${percentage}%` }}
          />
        </div>
      </div>

      <div className="flex items-center justify-between text-[12px] text-navy-400 dark:text-gray-500">
        <span>{sentCount} sent</span>
        <span>{pendingCount} pending</span>
      </div>
    </Link>
  )
}
