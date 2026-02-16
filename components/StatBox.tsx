interface StatBoxProps {
  label: string
  value: string | number
  subtitle?: string
}

export function StatBox({ label, value, subtitle }: StatBoxProps) {
  return (
    <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
      <p className="text-[13px] font-medium text-navy-500 mb-1">{label}</p>
      <p className="text-2xl font-bold text-navy">{value}</p>
      {subtitle && (
        <p className="text-[12px] text-navy-400 mt-1">{subtitle}</p>
      )}
    </div>
  )
}
