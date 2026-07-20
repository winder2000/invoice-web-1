/**
 * 견적서 상태 → Badge variant 매핑 유틸리티
 */

import type { InvoiceStatus } from '@/types/invoice'

/**
 * 견적서 상태에 대응하는 shadcn/ui Badge variant를 반환
 * - pending(대기) → secondary
 * - approved(승인) → default
 * - rejected(거절) → destructive
 * @param status 견적서 상태
 * @returns Badge variant 문자열
 */
export function getStatusBadgeVariant(
  status: InvoiceStatus
): 'secondary' | 'default' | 'destructive' {
  const variantMap = {
    pending: 'secondary',
    approved: 'default',
    rejected: 'destructive',
  } as const

  return variantMap[status]
}
