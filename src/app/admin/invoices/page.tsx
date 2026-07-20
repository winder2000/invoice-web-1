import type { Metadata } from 'next'
import { InvoiceFilters } from '@/components/admin/invoice-filters'
import { InvoiceEmptyState } from '@/components/admin/invoice-empty-state'
import { InvoiceErrorState } from '@/components/admin/invoice-error-state'
import { InvoicePagination } from '@/components/admin/invoice-pagination'
import { createCachedInvoiceListFetcher } from '@/lib/cache'
import {
  getInvoicesFromNotion,
  searchInvoices,
} from '@/lib/services/invoice.service'
import { INVOICE_STATUS } from '@/lib/constants'
import type { InvoiceListItem, InvoiceStatus } from '@/types/invoice'

export const metadata: Metadata = {
  title: '견적서 목록',
  description: '발행된 견적서 전체 목록을 조회하고 관리합니다.',
}

interface AdminInvoicesPageProps {
  searchParams: Promise<{
    status?: string
    sort?: string
    cursor?: string
    prev?: string
  }>
}

/** 유효한 InvoiceStatus 값인지 검증하는 타입 가드 */
function isInvoiceStatus(value: string): value is InvoiceStatus {
  return (Object.values(INVOICE_STATUS) as string[]).includes(value)
}

/** 유효한 목록 정렬 기준 값인지 검증하는 타입 가드 */
function isValidSortBy(value: string): value is 'issue_date' | 'total_amount' {
  return value === 'issue_date' || value === 'total_amount'
}

// 목록 조회 함수에 60초 캐싱 적용 (단건 조회 캐시와 태그 분리: 'invoice-list')
const cachedGetInvoicesFromNotion = createCachedInvoiceListFetcher(
  getInvoicesFromNotion,
  ['getInvoicesFromNotion']
)
const cachedSearchInvoices = createCachedInvoiceListFetcher(searchInvoices, [
  'searchInvoices',
])

/**
 * 견적서 목록 페이지 (Phase 3: 실제 Notion 데이터 연동)
 *
 * - 상태 필터가 있으면 `searchInvoices`(필터 지원)를, 없으면 `getInvoicesFromNotion`을 사용
 * - 페이지네이션은 URL 쿼리(cursor/prev)를 기반으로 Server Component에서 처리
 * - 조회 실패 시 인라인 에러 UI, 0건이면 빈 상태 UI를 표시
 */
export default async function AdminInvoicesPage({
  searchParams,
}: AdminInvoicesPageProps) {
  const params = await searchParams

  const statusParam = params.status
  const status: InvoiceStatus | undefined =
    statusParam && isInvoiceStatus(statusParam) ? statusParam : undefined

  const sortParam = params.sort
  const sortBy = sortParam && isValidSortBy(sortParam) ? sortParam : undefined

  const cursor = params.cursor
  const prevCursors = params.prev ? params.prev.split(',').filter(Boolean) : []

  let invoices: InvoiceListItem[]
  let nextCursor: string | null = null
  let hasMore = false
  let hasError = false

  try {
    const result = status
      ? await cachedSearchInvoices({ status }, 10, cursor)
      : await cachedGetInvoicesFromNotion(10, cursor, sortBy)

    invoices = result.invoices
    nextCursor = result.nextCursor
    hasMore = result.hasMore
  } catch {
    hasError = true
    invoices = []
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">견적서 목록</h1>
        <p className="text-muted-foreground mt-1 text-sm">
          발행된 모든 견적서를 조회하고 클라이언트 공유 링크를 관리합니다.
        </p>
      </div>

      {hasError ? (
        <InvoiceErrorState />
      ) : invoices.length === 0 &&
        !status &&
        prevCursors.length === 0 &&
        !cursor ? (
        // 상태 필터 없이 첫 페이지 자체가 0건인 경우 (발행된 견적서가 아예 없음)
        <InvoiceEmptyState />
      ) : (
        <>
          {/* 상태 필터 + 정렬은 상호작용이 필요하므로 클라이언트 컴포넌트에서 처리 */}
          {/* 필터 적용 결과 0건인 경우는 InvoiceFilters 내부에서 EmptyState로 표시됨 */}
          <InvoiceFilters invoices={invoices} currentStatus={status} />

          <InvoicePagination
            currentCursor={cursor}
            nextCursor={nextCursor}
            hasMore={hasMore}
            status={status}
            sort={sortBy}
            prevCursors={prevCursors}
          />
        </>
      )}
    </div>
  )
}
