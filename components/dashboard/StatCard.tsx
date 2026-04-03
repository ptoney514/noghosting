import { Card } from '@/components/ui/Card'
import { StarRating } from '@/components/ui/StarRating'

interface StatCardProps {
  title: string
  value: string | number
  subtitle?: string
  type?: 'number' | 'rating' | 'percentage'
  trend?: 'up' | 'down' | 'neutral'
  trendValue?: string
}

export function StatCard({
  title,
  value,
  subtitle,
  type = 'number',
  trend,
  trendValue
}: StatCardProps) {
  return (
    <Card>
      <p className="text-sm text-gray-500 dark:text-gray-400 mb-2">{title}</p>
      {type === 'rating' ? (
        <div className="flex items-center gap-2">
          <StarRating value={Number(value)} readonly size="md" />
          <span className="text-2xl font-bold text-navy dark:text-gray-100">{value}</span>
        </div>
      ) : (
        <p className="text-3xl font-bold text-navy">
          {type === 'percentage' ? `${value}%` : value}
        </p>
      )}
      {subtitle && (
        <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">{subtitle}</p>
      )}
      {trend && trendValue && (
        <div className="flex items-center gap-1 mt-2">
          <span className={`text-xs font-medium ${
            trend === 'up' ? 'text-green' :
            trend === 'down' ? 'text-red-500' : 'text-gray-500'
          }`}>
            {trend === 'up' ? '↑' : trend === 'down' ? '↓' : '→'} {trendValue}
          </span>
        </div>
      )}
    </Card>
  )
}
