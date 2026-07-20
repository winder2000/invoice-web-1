import { SignJWT, jwtVerify } from 'jose'
import { cookies } from 'next/headers'
import { env } from '@/lib/env'
import type { SessionPayload } from '@/types/auth'

/**
 * 세션 쿠키 이름
 */
const SESSION_COOKIE_NAME = 'admin_session'

/**
 * 세션 만료 기간 (7일, 초 단위)
 */
const SESSION_DURATION_SECONDS = 60 * 60 * 24 * 7

/**
 * JWT 서명/검증에 사용할 비밀 키를 Uint8Array로 변환
 * jose는 Uint8Array 형태의 키를 요구함
 */
function getSecretKey(): Uint8Array {
  if (!env.SESSION_SECRET) {
    throw new Error('SESSION_SECRET 환경변수가 설정되어 있지 않습니다')
  }

  return new TextEncoder().encode(env.SESSION_SECRET)
}

/**
 * 관리자 세션 생성
 * JWT를 발급하여 httpOnly 쿠키에 저장
 */
export async function createSession(): Promise<void> {
  const payload: SessionPayload = {
    isAuthenticated: true,
    loginTime: Date.now(),
  }

  const token = await new SignJWT({ ...payload })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime(`${SESSION_DURATION_SECONDS}s`)
    .sign(getSecretKey())

  const cookieStore = await cookies()
  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    secure: env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: SESSION_DURATION_SECONDS,
    path: '/',
  })
}

/**
 * 현재 요청의 세션 조회 및 검증
 *
 * @returns 유효한 세션이면 SessionPayload, 없거나 유효하지 않으면 null
 */
export async function getSession(): Promise<SessionPayload | null> {
  const cookieStore = await cookies()
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value

  if (!token) {
    return null
  }

  try {
    const { payload } = await jwtVerify(token, getSecretKey())

    return {
      isAuthenticated: Boolean(payload.isAuthenticated),
      loginTime: Number(payload.loginTime),
    }
  } catch {
    // 서명 불일치, 만료 등 검증 실패 시 세션 없음으로 처리
    return null
  }
}

/**
 * 관리자 세션 삭제 (로그아웃)
 */
export async function deleteSession(): Promise<void> {
  const cookieStore = await cookies()
  cookieStore.delete(SESSION_COOKIE_NAME)
}
