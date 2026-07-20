import type { Metadata } from 'next'
import Link from 'next/link'
import { FileText, LogOut } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ThemeToggle } from '@/components/theme-toggle'
import { AdminSidebar } from '@/components/admin/admin-sidebar'
import { logoutAction } from './actions'

export const metadata: Metadata = {
  title: {
    template: '%s | 관리자',
    default: '관리자',
  },
  description: '견적서 관리자 페이지입니다.',
}

/**
 * 관리자 공통 레이아웃
 * 상단 헤더 + 좌측 사이드바 네비게이션을 제공하며, 하위 모든 /admin/* 페이지에 적용됨
 * 인증 여부는 middleware.ts에서 사전에 검증됨
 */
export default function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="bg-muted/30 flex min-h-screen flex-col">
      <header className="bg-background sticky top-0 z-10 border-b">
        <div className="flex h-14 items-center justify-between px-4">
          {/* 로고 / 홈 링크 */}
          <Link href="/admin" className="flex items-center gap-2 font-semibold">
            <FileText className="h-5 w-5" />
            <span>견적서 관리 시스템</span>
          </Link>

          <nav className="flex items-center gap-4">
            <form action={logoutAction}>
              <Button variant="ghost" size="sm" type="submit">
                <LogOut className="h-4 w-4" />
                로그아웃
              </Button>
            </form>

            {/* 다크/라이트/시스템 테마 전환 토글 */}
            <ThemeToggle />
          </nav>
        </div>
      </header>

      <div className="flex flex-1">
        <AdminSidebar />
        <main className="min-w-0 flex-1 border-l px-6 py-8">{children}</main>
      </div>
    </div>
  )
}
