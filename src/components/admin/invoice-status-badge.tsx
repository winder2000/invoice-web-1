import { Badge } from '@/components/ui/badge'
import { INVOICE_STATUS_LABELS } from '@/lib/constants'
import { getStatusBadgeVariant } from '@/lib/utils/status-badge'
import type { InvoiceStatus } from '@/types/invoice'

interface InvoiceStatusBadgeProps {
  /** 견적서 상태 (pending/approved/rejected) */
  status: InvoiceStatus
}

/**
 * 견적서 상태를 색상 + 한글 라벨로 표시하는 Badge 래퍼 컴포넌트
 * 대기(secondary) / 승인(default) / 거절(destructive) 3가지 색상으로 구분
 */
export function InvoiceStatusBadge({ status }: InvoiceStatusBadgeProps) {
  return (
    <Badge variant={getStatusBadgeVariant(status)}>
      {INVOICE_STATUS_LABELS[status]}
    </Badge>
  )
}
