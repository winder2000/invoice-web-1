'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { LayoutDashboard, FileText } from 'lucide-react'
import { cn } from '@/lib/utils'

/** 사이드바 네비게이션 항목 */
const NAV_ITEMS = [
  { href: '/admin', label: '대시보드', icon: LayoutDashboard },
  { href: '/admin/invoices', label: '견적서 목록', icon: FileText },
] as const

/**
 * 관리자 레이아웃 좌측 사이드바 네비게이션
 * 현재 경로와 일치하는 메뉴를 강조 표시한다
 */
export function AdminSidebar() {
  const pathname = usePathname()

  return (
    <nav className="flex w-56 shrink-0 flex-col gap-1 p-4">
      {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
        const isActive =
          href === '/admin' ? pathname === '/admin' : pathname.startsWith(href)

        return (
          <Link
            key={href}
            href={href}
            className={cn(
              'flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium transition-colors',
              isActive
                ? 'bg-primary text-primary-foreground'
                : 'text-muted-foreground hover:bg-muted hover:text-foreground'
            )}
          >
            <Icon className="h-4 w-4" />
            {label}
          </Link>
        )
      })}
    </nav>
  )
}
