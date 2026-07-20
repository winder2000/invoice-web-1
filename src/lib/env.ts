import { z } from 'zod'

const envSchema = z.object({
  NODE_ENV: z
    .enum(['development', 'production', 'test'])
    .default('development'),
  VERCEL_URL: z.string().optional(),
  NEXT_PUBLIC_APP_URL: z.string().url().optional(),
  NEXT_PUBLIC_BASE_URL: z
    .string()
    .url()
    .optional()
    .default('http://localhost:3000'),
  NOTION_API_KEY: z
    .string()
    .min(1, 'NOTION_API_KEY는 필수입니다')
    .refine(
      key => key.startsWith('secret_') || key.startsWith('ntn_'),
      'NOTION_API_KEY는 "secret_" 또는 "ntn_"로 시작해야 합니다'
    ),
  NOTION_DATABASE_ID: z
    .string()
    .min(1, 'NOTION_DATABASE_ID는 필수입니다')
    .length(32, 'NOTION_DATABASE_ID는 32자여야 합니다'),
  ADMIN_PASSWORD: z
    .string()
    .min(8, 'ADMIN_PASSWORD는 최소 8자 이상이어야 합니다')
    .optional(),
  SESSION_SECRET: z
    .string()
    .length(32, 'SESSION_SECRET은 정확히 32자여야 합니다')
    .optional(),
})

export const env = envSchema.parse({
  NODE_ENV: process.env.NODE_ENV,
  VERCEL_URL: process.env.VERCEL_URL,
  NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL,
  NEXT_PUBLIC_BASE_URL: process.env.NEXT_PUBLIC_BASE_URL,
  NOTION_API_KEY: process.env.NOTION_API_KEY,
  NOTION_DATABASE_ID: process.env.NOTION_DATABASE_ID,
  ADMIN_PASSWORD: process.env.ADMIN_PASSWORD,
  SESSION_SECRET: process.env.SESSION_SECRET,
})

/**
 * 프로덕션 환경 필수 환경변수 검증
 * 관리자 인증 기능(ADMIN_PASSWORD, SESSION_SECRET)은
 * 로컬 개발 시에는 선택사항이지만, 프로덕션 배포 시에는 반드시 설정되어야 함
 */
if (env.NODE_ENV === 'production') {
  const missingKeys: string[] = []

  if (!env.ADMIN_PASSWORD) missingKeys.push('ADMIN_PASSWORD')
  if (!env.SESSION_SECRET) missingKeys.push('SESSION_SECRET')

  if (missingKeys.length > 0) {
    throw new Error(
      `프로덕션 환경에서는 다음 환경변수가 필수입니다: ${missingKeys.join(', ')}`
    )
  }
}

export type Env = z.infer<typeof envSchema>
