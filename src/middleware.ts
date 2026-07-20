/**
 * Next.js Middleware
 * - API 라우트: Rate Limiting 적용
 * - /admin/* 라우트: 관리자 세션 인증 검증
 */

import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { jwtVerify } from 'jose'
import { checkRateLimit } from '@/lib/rate-limit'
import { env } from '@/lib/env'

/**
 * Rate Limit 설정
 */
const RATE_LIMIT_CONFIG = {
  /** 분당 최대 요청 횟수 */
  MAX_REQUESTS: 10,
  /** 시간 윈도우 (밀리초) - 60초 */
  WINDOW_MS: 60000,
} as const

/**
 * 세션 쿠키 이름 (src/lib/auth/session.ts와 동일한 값 유지 필요)
 */
const SESSION_COOKIE_NAME = 'admin_session'

/**
 * 관리자 세션 쿠키(JWT) 유효성 검증
 * Edge Runtime에서 동작해야 하므로 `next/headers`의 cookies() 대신
 * Middleware에 전달된 NextRequest의 쿠키를 직접 검증한다
 *
 * @param request - Next.js 요청 객체
 * @returns 세션이 유효하면 true
 */
async function isAdminAuthenticated(request: NextRequest): Promise<boolean> {
  const token = request.cookies.get(SESSION_COOKIE_NAME)?.value

  if (!token || !env.SESSION_SECRET) {
    return false
  }

  try {
    await jwtVerify(token, new TextEncoder().encode(env.SESSION_SECRET))
    return true
  } catch {
    return false
  }
}

/**
 * Middleware 함수
 * API 라우트: Rate Limiting 적용
 * /admin/* 라우트: 인증 미들웨어 적용
 */
export async function middleware(request: NextRequest) {
  // 관리자 라우트 인증 검사
  if (request.nextUrl.pathname.startsWith('/admin')) {
    const authenticated = await isAdminAuthenticated(request)

    if (!authenticated) {
      const loginUrl = new URL('/admin-login', request.url)
      return NextResponse.redirect(loginUrl)
    }

    return NextResponse.next()
  }

  // API 라우트에만 Rate Limiting 적용
  if (request.nextUrl.pathname.startsWith('/api/')) {
    // IP 주소 추출 (프록시 환경 고려)
    const ip =
      request.headers.get('x-forwarded-for')?.split(',')[0].trim() ||
      request.headers.get('x-real-ip') ||
      'unknown'

    // Rate Limit 검사
    const rateLimitResult = checkRateLimit(
      ip,
      RATE_LIMIT_CONFIG.MAX_REQUESTS,
      RATE_LIMIT_CONFIG.WINDOW_MS
    )

    // 제한 초과 시 429 응답
    if (!rateLimitResult.allowed) {
      return new NextResponse(
        JSON.stringify({
          error: '요청 한도를 초과했습니다.',
          message: `분당 최대 ${RATE_LIMIT_CONFIG.MAX_REQUESTS}회 요청 가능합니다.`,
          retryAfter: rateLimitResult.retryAfter,
        }),
        {
          status: 429,
          headers: {
            'Content-Type': 'application/json',
            'Retry-After': String(rateLimitResult.retryAfter || 60),
            'X-RateLimit-Limit': String(RATE_LIMIT_CONFIG.MAX_REQUESTS),
            'X-RateLimit-Remaining': '0',
          },
        }
      )
    }

    // 정상 요청 - Rate Limit 헤더 추가
    const response = NextResponse.next()
    response.headers.set(
      'X-RateLimit-Limit',
      String(RATE_LIMIT_CONFIG.MAX_REQUESTS)
    )
    response.headers.set(
      'X-RateLimit-Remaining',
      String(rateLimitResult.remaining)
    )

    return response
  }

  // API 라우트가 아닌 경우 그대로 통과
  return NextResponse.next()
}

/**
 * Middleware 적용 경로 설정
 * - API 라우트 (/api/*): Rate Limiting
 * - 관리자 라우트 (/admin/*): 인증 검증
 */
export const config = {
  matcher: ['/api/:path*', '/admin/:path*'],
}
