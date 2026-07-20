import { Skeleton } from '@/components/ui/skeleton'
import { InvoiceTableSkeleton } from '@/components/admin/invoice-table-skeleton'

/**
 * 견적서 목록 페이지 로딩 UI
 * Suspense 기반 스트리밍 중 표시되는 스켈레톤
 * 실제 테이블과 동일한 컬럼 구조의 InvoiceTableSkeleton을 사용해 레이아웃 시프트 방지
 */
export default function AdminInvoicesLoading() {
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <Skeleton className="h-8 w-40" />
        <Skeleton className="h-4 w-72" />
      </div>

      <div className="space-y-4">
        {/* 필터/정렬 UI 스켈레톤 */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <Skeleton className="h-10 w-full sm:w-40" />
          <Skeleton className="h-10 w-full sm:w-40" />
        </div>

        {/* 테이블 스켈레톤 */}
        <div className="overflow-x-auto rounded-lg border">
          <InvoiceTableSkeleton />
        </div>
      </div>
    </div>
  )
}
