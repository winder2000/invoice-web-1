'use server'

import { redirect } from 'next/navigation'
import { loginSchema } from '@/lib/schemas/auth'
import { verifyPassword } from '@/lib/auth/password'
import { createSession } from '@/lib/auth/session'

/**
 * 로그인 액션 결과 타입
 */
export interface LoginActionState {
  success: boolean
  message?: string
}

/**
 * 관리자 로그인 Server Action
 * 비밀번호 검증 후 세션 생성 및 `/admin/invoices`로 리다이렉트
 *
 * @param prevState - useActionState의 이전 상태
 * @param formData - 폼 데이터 (password 필드 포함)
 */
export async function loginAction(
  prevState: LoginActionState,
  formData: FormData
): Promise<LoginActionState> {
  // 🚀 서버 사이드 스키마 검증 (클라이언트 검증 우회 대비)
  const validatedFields = loginSchema.safeParse({
    password: formData.get('password'),
  })

  if (!validatedFields.success) {
    return {
      success: false,
      message: '비밀번호를 입력해주세요',
    }
  }

  const { password } = validatedFields.data

  // 비밀번호 검증
  const isValid = verifyPassword(password)

  if (!isValid) {
    return {
      success: false,
      message: '비밀번호가 올바르지 않습니다',
    }
  }

  // 세션 생성 (httpOnly 쿠키 발급)
  await createSession()

  // 로그인 성공 시 관리자 목록 페이지로 이동
  redirect('/admin/invoices')
}
