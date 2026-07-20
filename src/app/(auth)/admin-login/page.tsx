import type { Metadata } from 'next'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { LoginForm } from './login-form'

export const metadata: Metadata = {
  title: '관리자 로그인',
  description: '견적서 관리자 로그인 페이지입니다.',
}

/**
 * 관리자 로그인 페이지
 * 비인증 상태에서 /admin/* 접근 시 middleware에 의해 이 경로로 리다이렉트됨
 */
export default function AdminLoginPage() {
  return (
    <div className="bg-muted/30 flex min-h-screen items-center justify-center px-4">
      <Card className="w-full max-w-sm">
        <CardHeader>
          <CardTitle className="text-2xl">관리자 로그인</CardTitle>
          <CardDescription>
            견적서 관리 페이지에 접근하려면 비밀번호를 입력하세요.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <LoginForm />
        </CardContent>
      </Card>
    </div>
  )
}
