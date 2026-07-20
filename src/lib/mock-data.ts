/**
 * 더미 데이터 생성 유틸리티
 * 개발 및 테스트 환경에서 사용할 샘플 견적서 데이터 생성
 */

import type {
  Invoice,
  InvoiceItem,
  InvoiceListItem,
  InvoiceStatus,
} from '@/types/invoice'

/**
 * 더미 견적 항목 생성
 */
function generateMockItems(): InvoiceItem[] {
  return [
    {
      id: 'item-1',
      description: '웹사이트 디자인',
      quantity: 1,
      unitPrice: 5000000,
      amount: 5000000,
    },
    {
      id: 'item-2',
      description: '프론트엔드 개발',
      quantity: 1,
      unitPrice: 8000000,
      amount: 8000000,
    },
    {
      id: 'item-3',
      description: '백엔드 API 개발',
      quantity: 1,
      unitPrice: 7000000,
      amount: 7000000,
    },
    {
      id: 'item-4',
      description: '데이터베이스 설계',
      quantity: 1,
      unitPrice: 3000000,
      amount: 3000000,
    },
    {
      id: 'item-5',
      description: '유지보수 (6개월)',
      quantity: 6,
      unitPrice: 500000,
      amount: 3000000,
    },
  ]
}

/**
 * 더미 견적서 생성
 * @returns 샘플 견적서 데이터
 */
export function generateMockInvoice(): Invoice {
  const items = generateMockItems()
  const totalAmount = items.reduce((sum, item) => sum + item.amount, 0)

  return {
    id: 'mock-invoice-001',
    invoiceNumber: 'INV-2025-001',
    clientName: 'ABC 주식회사',
    issueDate: '2025-10-07',
    validUntil: '2025-10-21',
    items,
    totalAmount,
    status: 'pending',
  }
}

/**
 * 여러 개의 더미 견적서 생성
 * @param count 생성할 견적서 개수
 * @returns 샘플 견적서 배열
 */
export function generateMockInvoices(count: number): Invoice[] {
  return Array.from({ length: count }, (_, index) => {
    const invoice = generateMockInvoice()
    return {
      ...invoice,
      id: `mock-invoice-${String(index + 1).padStart(3, '0')}`,
      invoiceNumber: `INV-2025-${String(index + 1).padStart(3, '0')}`,
      clientName: `클라이언트 ${index + 1}`,
    }
  })
}

/**
 * 관리자 목록 페이지(Phase 2 UI)용 더미 InvoiceListItem 배열 생성
 * 상태값을 pending/approved/rejected 3종으로 순환 배정하고,
 * 발행일도 항목마다 다르게(최근 N일 이내로 분산) 생성하여
 * 필터/정렬 UI 동작을 눈으로 확인할 수 있도록 구성
 *
 * @param count 생성할 목록 아이템 개수
 * @param options.statuses 순환 배정에 사용할 상태 배열 (기본값: pending/approved/rejected 순환)
 * @returns InvoiceListItem 배열
 */
export function generateMockInvoiceListItems(
  count: number,
  options?: { statuses?: InvoiceStatus[] }
): InvoiceListItem[] {
  const statuses: InvoiceStatus[] = options?.statuses ?? [
    'pending',
    'approved',
    'rejected',
  ]

  const today = new Date()

  return Array.from({ length: count }, (_, index) => {
    // 발행일을 항목마다 다르게 분산 (오늘로부터 0 ~ count*3일 이전 사이)
    const issueDate = new Date(today)
    issueDate.setDate(today.getDate() - index * 3)

    return {
      id: `mock-invoice-list-${String(index + 1).padStart(3, '0')}`,
      invoiceNumber: `INV-2025-${String(index + 1).padStart(3, '0')}`,
      clientName: `클라이언트 ${index + 1}`,
      issueDate: issueDate.toISOString().split('T')[0],
      totalAmount: 1000000 + (index % 10) * 500000,
      status: statuses[index % statuses.length],
    }
  })
}
