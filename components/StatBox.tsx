interface StatBoxProps {
  label: string
  value: string | number
  subtitle?: string
}

export function StatBox({ label, value, subtitle }: StatBoxProps) {
  return (
    <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-100 dark:border-gray-800 shadow-sm p-5">
      <p className="text-[13px] font-medium text-navy-500 dark:text-gray-400 mb-1">{label}</p>
      <p className="text-2xl font-bold text-navy dark:text-gray-100">{value}</p>
      {subtitle && (
        <p className="text-[12px] text-navy-400 dark:text-gray-500 mt-1">{subtitle}</p>
      )}
    </div>
  )
}
