import Link from 'next/link'

interface BreadcrumbItem {
  label: string
  href?: string
}

interface BreadcrumbProps {
  items: BreadcrumbItem[]
}

export function Breadcrumb({ items }: BreadcrumbProps) {
  return (
    <nav className="flex items-center gap-1.5 text-[13px] font-sans mb-6">
      {items.map((item, i) => {
        const isLast = i === items.length - 1
        return (
          <span key={i} className="flex items-center gap-1.5">
            {i > 0 && <span className="text-navy-400 dark:text-gray-500">›</span>}
            {isLast || !item.href ? (
              <span className={isLast ? 'font-bold text-navy dark:text-gray-100' : 'text-navy-500 dark:text-gray-400'}>
                {item.label}
              </span>
            ) : (
              <Link
                href={item.href}
                className="text-navy-500 dark:text-gray-400 hover:text-navy dark:hover:text-gray-100 transition-colors"
              >
                {item.label}
              </Link>
            )}
          </span>
        )
      })}
    </nav>
  )
}
