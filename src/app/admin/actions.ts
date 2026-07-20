'use server'

import { redirect } from 'next/navigation'
import { deleteSession } from '@/lib/auth/session'

/**
 * 관리자 로그아웃 Server Action
 * 세션 쿠키를 삭제하고 로그인 페이지로 리다이렉트
 */
export async function logoutAction(): Promise<void> {
  await deleteSession()
  redirect('/admin-login')
}
