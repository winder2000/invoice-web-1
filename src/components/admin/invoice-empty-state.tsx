import { FileX2 } from 'lucide-react'

/**
 * 견적서 목록이 비어있을 때 표시하는 안내 UI
 * 필터링 결과가 없거나 발행된 견적서가 없는 경우 공통으로 사용
 */
export function InvoiceEmptyState() {
  return (
    <div className="text-muted-foreground flex min-h-[300px] flex-col items-center justify-center gap-3 rounded-lg border border-dashed text-sm">
      <FileX2 className="h-10 w-10" aria-hidden="true" />
      <p>조건에 맞는 견적서가 없습니다.</p>
    </div>
  )
}
