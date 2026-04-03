'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { ThemeToggle } from '@/components/ThemeToggle'

export function Header() {
  const pathname = usePathname()

  const isPublicPage =
    pathname?.startsWith('/feedback/') || pathname?.startsWith('/survey/')

  if (isPublicPage) {
    return (
      <header className="bg-white dark:bg-gray-900 border-b-[3px] border-brand">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-center py-4">
            <Link href="/" className="flex items-baseline gap-0.5">
              <span className="font-serif text-[1.35rem] font-bold text-navy dark:text-gray-100 tracking-tight">
                NoGhosting
              </span>
              <span className="text-brand font-semibold text-sm">.org</span>
            </Link>
          </div>
        </div>
      </header>
    )
  }

  return (
    <header className="bg-white dark:bg-gray-900 border-b-[3px] border-brand sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center py-4">
          <Link href="/" className="flex items-baseline gap-0.5">
            <span className="font-serif text-[1.35rem] font-bold text-navy dark:text-gray-100 tracking-tight">
              NoGhosting
            </span>
            <span className="text-brand font-semibold text-sm">.org</span>
          </Link>

          <nav className="flex items-center gap-8">
            <NavLink href="/upload" current={pathname === '/upload'}>
              Upload
            </NavLink>
            <NavLink
              href="/dashboard"
              current={pathname?.startsWith('/dashboard')}
            >
              Dashboard
            </NavLink>
            <NavLink href="/history" current={pathname === '/history'}>
              History
            </NavLink>
            <NavLink href="/settings" current={pathname === '/settings'}>
              Settings
            </NavLink>
            <ThemeToggle />
          </nav>
        </div>
      </div>
    </header>
  )
}

function NavLink({
  href,
  current,
  children,
}: {
  href: string
  current?: boolean
  children: React.ReactNode
}) {
  return (
    <Link
      href={href}
      className={`text-sm font-medium transition-colors ${
        current ? 'text-brand' : 'text-navy-500 hover:text-navy dark:text-gray-400 dark:hover:text-gray-100'
      }`}
    >
      {children}
    </Link>
  )
}
