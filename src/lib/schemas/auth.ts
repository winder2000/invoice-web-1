import { z } from 'zod'

/**
 * 관리자 로그인 폼 검증 스키마
 * 비밀번호 단일 필드로 구성 (별도 아이디 없음)
 */
export const loginSchema = z.object({
  password: z.string().min(1, '비밀번호를 입력해주세요'),
})

export type LoginSchema = z.infer<typeof loginSchema>
