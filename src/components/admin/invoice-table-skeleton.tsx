import { Skeleton } from '@/components/ui/skeleton'
import {
  Table,
  TableHeader,
  TableBody,
  TableHead,
  TableRow,
  TableCell,
} from '@/components/ui/table'

interface InvoiceTableSkeletonProps {
  /** 표시할 스켈레톤 행 개수 (기본값: 5) */
  rows?: number
}

/**
 * 견적서 목록 테이블 로딩 스켈레톤
 * 실제 InvoiceTable과 동일한 컬럼 구조로 배치하여 레이아웃 시프트 방지
 */
export function InvoiceTableSkeleton({ rows = 5 }: InvoiceTableSkeletonProps) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>견적서번호</TableHead>
          <TableHead>클라이언트명</TableHead>
          <TableHead>발행일</TableHead>
          <TableHead className="text-right">총금액</TableHead>
          <TableHead>상태</TableHead>
          <TableHead className="text-right">링크복사</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {[...Array(rows)].map((_, i) => (
          <TableRow key={i}>
            <TableCell>
              <Skeleton className="h-5 w-24" />
            </TableCell>
            <TableCell>
              <Skeleton className="h-5 w-32" />
            </TableCell>
            <TableCell>
              <Skeleton className="h-5 w-20" />
            </TableCell>
            <TableCell className="text-right">
              <Skeleton className="ml-auto h-5 w-24" />
            </TableCell>
            <TableCell>
              <Skeleton className="h-5 w-12 rounded-md" />
            </TableCell>
            <TableCell className="text-right">
              <Skeleton className="ml-auto h-8 w-8 rounded-md" />
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}
