import {
  Table,
  TableHeader,
  TableBody,
  TableHead,
  TableRow,
  TableCell,
} from '@/components/ui/table'
import { InvoiceStatusBadge } from '@/components/admin/invoice-status-badge'
import { CopyLinkButton } from '@/components/admin/copy-link-button'
import { formatDate, formatCurrency } from '@/lib/format'
import type { InvoiceListItem } from '@/types/invoice'

interface InvoiceTableProps {
  /** 테이블에 표시할 견적서 목록 아이템 배열 */
  invoices: InvoiceListItem[]
}

/**
 * 견적서 목록 테이블 컴포넌트 (shadcn/ui Table 기반)
 * 컬럼: 견적서번호, 클라이언트명, 발행일, 총금액, 상태, 링크복사
 *
 * 좁은 화면 대응을 위해 상위 컴포넌트(page.tsx)에서 overflow-x-auto wrapper를 적용
 */
export function InvoiceTable({ invoices }: InvoiceTableProps) {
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
        {invoices.map(invoice => (
          <TableRow key={invoice.id}>
            <TableCell className="font-medium">
              {invoice.invoiceNumber}
            </TableCell>
            <TableCell>{invoice.clientName}</TableCell>
            <TableCell>{formatDate(invoice.issueDate, 'short')}</TableCell>
            <TableCell className="text-right">
              {formatCurrency(invoice.totalAmount)}
            </TableCell>
            <TableCell>
              <InvoiceStatusBadge status={invoice.status} />
            </TableCell>
            <TableCell className="text-right">
              <CopyLinkButton invoiceId={invoice.id} />
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}
