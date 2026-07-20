/**
 * 관리자 인증 관련 타입 정의
 * 비밀번호 기반 단일 관리자 세션 인증 시스템
 */

/**
 * 로그인 폼 데이터 인터페이스
 * React Hook Form + Zod 검증에 사용
 */
export interface LoginFormData {
  /** 관리자 비밀번호 */
  password: string
}

/**
 * 세션 페이로드 인터페이스
 * JWT(jose)로 서명되어 httpOnly 쿠키에 저장되는 내용
 */
export interface SessionPayload {
  /** 인증 여부 */
  isAuthenticated: boolean
  /** 로그인 시각 (타임스탬프, ms) */
  loginTime: number
}
