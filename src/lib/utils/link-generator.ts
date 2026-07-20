/**
 * 견적서 고유 URL 생성
 *
 * 클라이언트 컴포넌트에서도 사용되므로 서버 전용 시크릿까지 검증하는
 * `@/lib/env`를 import하지 않고, `NEXT_PUBLIC_` 환경변수를 직접 참조한다.
 *
 * @param invoiceId - 견적서 ID
 * @returns 견적서 전체 URL
 */
export function generateInvoiceUrl(invoiceId: string): string {
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'
  return `${baseUrl}/invoice/${invoiceId}`
}

/**
 * 짧은 URL 표시용 (선택사항)
 * @param invoiceId - 견적서 ID
 * @returns 짧게 표시할 ID
 */
export function generateShortUrl(invoiceId: string): string {
  const shortId = invoiceId.substring(0, 8)
  return `...${shortId}`
}
