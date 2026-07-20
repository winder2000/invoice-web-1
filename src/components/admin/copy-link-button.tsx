'use client'

import { Check, Copy } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useClipboard } from '@/hooks/use-clipboard'
import { generateInvoiceUrl } from '@/lib/utils/link-generator'

interface CopyLinkButtonProps {
  /** 공유 링크를 생성할 견적서 ID (Notion 페이지 ID) */
  invoiceId: string
}

/**
 * 견적서 목록 각 행에서 클라이언트 공유 링크를 복사하는 버튼
 * `generateInvoiceUrl`로 URL을 생성하고 `useClipboard` 훅으로 복사/토스트를 처리한다.
 */
export function CopyLinkButton({ invoiceId }: CopyLinkButtonProps) {
  const { copy, isCopied } = useClipboard()
  const shareUrl = generateInvoiceUrl(invoiceId)

  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={() => copy(shareUrl)}
      aria-label="링크 복사"
    >
      {isCopied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
      <span className="sr-only">링크 복사</span>
    </Button>
  )
}
