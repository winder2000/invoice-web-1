'use client'

import { useMemo, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { InvoiceTable } from '@/components/admin/invoice-table'
import { InvoiceEmptyState } from '@/components/admin/invoice-empty-state'
import { INVOICE_STATUS_LABELS } from '@/lib/constants'
import type { InvoiceListItem, InvoiceStatus } from '@/types/invoice'

interface InvoiceFiltersProps {
  /** 서버에서 조회한 (이미 상태 필터가 적용된) 견적서 목록 */
  invoices: InvoiceListItem[]
  /** 현재 적용된 상태 필터 값 (URL 쿼리 `status`와 동기화) */
  currentStatus?: InvoiceStatus
}

/** 상태 필터 옵션 값 ('all'은 전체 조회를 의미) */
type StatusFilterValue = InvoiceStatus | 'all'

/** 정렬 기준 옵션 값 */
type SortOption = 'issueDate' | 'totalAmount'

/**
 * 견적서 목록 상태 필터 + 정렬 UI
 *
 * - 상태 필터: 페이지네이션과 함께 동작해야 하므로 서버사이드(`searchInvoices`)로 처리.
 *   값 변경 시 URL 쿼리(`?status=...`)를 갱신해 Server Component가 재조회하도록 한다.
 * - 정렬: 이미 서버에서 받아온 "현재 페이지" 데이터 안에서만 재배열하면 되므로
 *   페이지네이션과 무관하게 클라이언트 사이드에서 즉시 처리한다.
 */
export function InvoiceFilters({
  invoices,
  currentStatus,
}: InvoiceFiltersProps) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [sortOption, setSortOption] = useState<SortOption>('issueDate')

  const statusFilter: StatusFilterValue = currentStatus ?? 'all'

  const sortedInvoices = useMemo(() => {
    // 원본 배열을 변경하지 않도록 복사 후 정렬
    return [...invoices].sort((a, b) => {
      if (sortOption === 'totalAmount') {
        return b.totalAmount - a.totalAmount
      }
      // 발행일순 (최신순)
      return new Date(b.issueDate).getTime() - new Date(a.issueDate).getTime()
    })
  }, [invoices, sortOption])

  // 상태 필터 변경 시 URL 쿼리를 갱신하여 서버에서 재조회하도록 함
  // 필터가 바뀌면 페이지네이션 커서(cursor, prev)는 더 이상 유효하지 않으므로 초기화
  const handleStatusChange = (value: StatusFilterValue) => {
    const query = new URLSearchParams(searchParams.toString())
    query.delete('cursor')
    query.delete('prev')

    if (value === 'all') {
      query.delete('status')
    } else {
      query.set('status', value)
    }

    const queryString = query.toString()
    router.push(`/admin/invoices${queryString ? `?${queryString}` : ''}`)
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        {/* 상태 필터 (서버사이드 재조회) */}
        <Select value={statusFilter} onValueChange={handleStatusChange}>
          <SelectTrigger className="w-full sm:w-40">
            <SelectValue placeholder="상태 필터" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">전체</SelectItem>
            {Object.entries(INVOICE_STATUS_LABELS).map(([value, label]) => (
              <SelectItem key={value} value={value}>
                {label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* 정렬 기준 (클라이언트 사이드, 현재 페이지 내에서만 재배열) */}
        <Select
          value={sortOption}
          onValueChange={value => setSortOption(value as SortOption)}
        >
          <SelectTrigger className="w-full sm:w-40">
            <SelectValue placeholder="정렬 기준" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="issueDate">발행일순</SelectItem>
            <SelectItem value="totalAmount">금액순</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* 필터/정렬된 목록 테이블 (가로 스크롤 대응) */}
      {sortedInvoices.length > 0 ? (
        <div className="overflow-x-auto rounded-lg border">
          <InvoiceTable invoices={sortedInvoices} />
        </div>
      ) : (
        <InvoiceEmptyState />
      )}
    </div>
  )
}
