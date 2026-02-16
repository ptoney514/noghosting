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
            {i > 0 && <span className="text-navy-400">›</span>}
            {isLast || !item.href ? (
              <span className={isLast ? 'font-bold text-navy' : 'text-navy-500'}>
                {item.label}
              </span>
            ) : (
              <Link
                href={item.href}
                className="text-navy-500 hover:text-navy transition-colors"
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
