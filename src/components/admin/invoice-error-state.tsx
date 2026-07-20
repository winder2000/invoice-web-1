import { AlertCircle } from 'lucide-react'

/**
 * 견적서 목록 조회 실패 시 표시하는 인라인 안내 UI
 *
 * `/admin/invoices`는 Server Component이므로 클라이언트 error.tsx 바운더리 대신
 * 서버 측 try/catch에서 잡은 에러를 이 컴포넌트로 인라인 렌더링한다.
 * (`/invoice/[id]/error.tsx`와 달리 페이지 레벨 에러 바운더리가 아님)
 */
export function InvoiceErrorState() {
  return (
    <div className="text-muted-foreground flex min-h-[300px] flex-col items-center justify-center gap-3 rounded-lg border border-dashed text-sm">
      <AlertCircle className="text-destructive h-10 w-10" aria-hidden="true" />
      <p>견적서 목록을 불러오지 못했습니다.</p>
      <p className="text-xs">잠시 후 새로고침하여 다시 시도해 주세요.</p>
    </div>
  )
}
