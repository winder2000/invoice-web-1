import Link from 'next/link'
import { ChevronLeftIcon, ChevronRightIcon } from 'lucide-react'
import { cn } from '@/lib/utils'
import { buttonVariants } from '@/components/ui/button'
import {
  Pagination,
  PaginationContent,
  PaginationItem,
} from '@/components/ui/pagination'

/** 첫 페이지(커서 없음)를 커서 스택에서 표현하기 위한 예약 토큰 */
const START_TOKEN = 'START'

interface InvoicePaginationProps {
  /** 현재 페이지 조회에 사용한 커서 (없으면 첫 페이지) */
  currentCursor?: string
  /** 현재 페이지의 다음 페이지 조회용 커서 (Notion API 반환값) */
  nextCursor: string | null
  /** 다음 페이지 존재 여부 */
  hasMore: boolean
  /** 현재 상태 필터 (URL 쿼리 유지를 위해 필요) */
  status?: string
  /** 현재 정렬 기준 (URL 쿼리 유지를 위해 필요) */
  sort?: string
  /** 이전 페이지로 돌아가기 위한 커서 히스토리 (현재 페이지 진입 전까지 거쳐온 커서 스택) */
  prevCursors: string[]
}

/**
 * 견적서 목록 페이지네이션 (Server Component 친화적)
 * Notion API의 커서 기반 페이지네이션 특성상 "다음 페이지" 커서만 응답으로 제공되므로,
 * "이전 페이지" 이동은 URL 쿼리(`prev`)에 방문한 커서 스택을 직접 쌓아 구현한다.
 * 첫 페이지는 커서가 없으므로 스택에는 예약 토큰(START_TOKEN)으로 저장한다.
 */
export function InvoicePagination({
  currentCursor,
  nextCursor,
  hasMore,
  status,
  sort,
  prevCursors,
}: InvoicePaginationProps) {
  const isFirstPage = !currentCursor

  // 공통 쿼리 파라미터(상태/정렬) 구성
  const buildQuery = (params: Record<string, string | undefined>) => {
    const query = new URLSearchParams()
    if (status) query.set('status', status)
    if (sort) query.set('sort', sort)
    Object.entries(params).forEach(([key, value]) => {
      if (value) query.set(key, value)
    })
    return query.toString()
  }

  // 이전 페이지: 커서 스택의 마지막 항목으로 되돌아감 (START_TOKEN이면 첫 페이지, 즉 cursor 없이 이동)
  const prevHref = (() => {
    if (isFirstPage) return null
    const newPrevCursors = prevCursors.slice(0, -1)
    const targetCursor = prevCursors[prevCursors.length - 1]
    const query = buildQuery({
      cursor: targetCursor === START_TOKEN ? undefined : targetCursor,
      prev: newPrevCursors.join(','),
    })
    return `/admin/invoices${query ? `?${query}` : ''}`
  })()

  // 다음 페이지: 현재 커서(없으면 START_TOKEN)를 스택에 쌓고 다음 커서로 이동
  const nextHref = (() => {
    if (!hasMore || !nextCursor) return null
    const newPrevCursors = [...prevCursors, currentCursor ?? START_TOKEN]
    const query = buildQuery({
      cursor: nextCursor,
      prev: newPrevCursors.join(','),
    })
    return `/admin/invoices${query ? `?${query}` : ''}`
  })()

  // 첫 페이지이면서 다음 페이지도 없으면 페이지네이션 자체를 숨김
  if (isFirstPage && !nextHref) {
    return null
  }

  // shadcn PaginationLink는 순수 <a> 태그만 렌더링하므로, Next.js 클라이언트 사이드
  // 네비게이션(prefetch)을 활용하기 위해 동일한 버튼 스타일을 <Link>에 직접 적용한다.
  const linkClassName = (disabled: boolean) =>
    cn(
      buttonVariants({ variant: 'ghost', size: 'default' }),
      'gap-1 px-2.5',
      disabled && 'pointer-events-none opacity-50'
    )

  return (
    <Pagination>
      <PaginationContent>
        <PaginationItem>
          {prevHref ? (
            <Link
              href={prevHref}
              aria-label="이전 페이지로 이동"
              className={linkClassName(false)}
            >
              <ChevronLeftIcon className="h-4 w-4" />
              <span className="hidden sm:block">이전</span>
            </Link>
          ) : (
            <span
              aria-disabled="true"
              aria-label="이전 페이지 없음"
              className={linkClassName(true)}
            >
              <ChevronLeftIcon className="h-4 w-4" />
              <span className="hidden sm:block">이전</span>
            </span>
          )}
        </PaginationItem>
        <PaginationItem>
          {nextHref ? (
            <Link
              href={nextHref}
              aria-label="다음 페이지로 이동"
              className={linkClassName(false)}
            >
              <span className="hidden sm:block">다음</span>
              <ChevronRightIcon className="h-4 w-4" />
            </Link>
          ) : (
            <span
              aria-disabled="true"
              aria-label="다음 페이지 없음"
              className={linkClassName(true)}
            >
              <span className="hidden sm:block">다음</span>
              <ChevronRightIcon className="h-4 w-4" />
            </span>
          )}
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  )
}
