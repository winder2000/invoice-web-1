import { env } from '@/lib/env'

/**
 * 관리자 비밀번호 검증
 * 단순 문자열 비교 방식 (환경변수 ADMIN_PASSWORD와 비교)
 *
 * @param password - 사용자가 입력한 비밀번호
 * @returns 비밀번호 일치 여부
 */
export function verifyPassword(password: string): boolean {
  if (!env.ADMIN_PASSWORD) {
    // 환경변수 미설정 시 로그인 자체를 차단
    return false
  }

  return password === env.ADMIN_PASSWORD
}
