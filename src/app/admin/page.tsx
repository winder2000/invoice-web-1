import type { Metadata } from 'next'
import Link from 'next/link'
import { FileText } from 'lucide-react'
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from '@/components/ui/card'
import { createCachedInvoiceListFetcher } from '@/lib/cache'
import { getInvoicesFromNotion } from '@/lib/services/invoice.service'

export const metadata: Metadata = {
  title: '대시보드',
  description: '견적서 관리 시스템 관리자 대시보드입니다.',
}

// 목록 조회와 동일한 캐시(60초, 'invoice-list' 태그)를 재사용
const cachedGetInvoicesFromNotion = createCachedInvoiceListFetcher(
  getInvoicesFromNotion,
  ['getInvoicesFromNotion']
)

/**
 * 관리자 대시보드 페이지
 * 견적서 목록으로 이동하는 진입 카드와 간단한 현황을 보여준다
 */
export default async function AdminDashboardPage() {
  let invoiceCount = 0
  let hasMore = false

  try {
    const result = await cachedGetInvoicesFromNotion(100)
    invoiceCount = result.invoices.length
    hasMore = result.hasMore
  } catch {
    // 대시보드는 요약 정보 표시가 목적이므로 조회 실패 시 0건으로 처리하고
    // 상세 에러는 견적서 목록 페이지에서 안내한다
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">관리자 대시보드</h1>
        <p className="text-muted-foreground mt-1 text-sm">
          견적서 관리 시스템에 오신 것을 환영합니다
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Link href="/admin/invoices">
          <Card className="hover:border-primary/50 transition-colors">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>견적서 관리</CardTitle>
                <FileText className="text-muted-foreground h-4 w-4" />
              </div>
              <CardDescription>
                발행한 모든 견적서를 확인하고 관리할 수 있습니다.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold">
                {invoiceCount}
                {hasMore ? '+' : ''}
                <span className="text-muted-foreground ml-1 text-sm font-normal">
                  건
                </span>
              </p>
            </CardContent>
          </Card>
        </Link>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>시작하기</CardTitle>
        </CardHeader>
        <CardContent className="text-muted-foreground space-y-1 text-sm">
          <p>
            왼쪽 사이드바에서{' '}
            <span className="text-foreground font-medium">견적서 목록</span>을
            클릭하여 모든 견적서를 확인하세요.
          </p>
          <p>
            견적서를 검색하고 필터링하여 원하는 정보를 빠르게 찾을 수 있습니다.
          </p>
        </CardContent>
      </Card>
    </div>
  )
}
