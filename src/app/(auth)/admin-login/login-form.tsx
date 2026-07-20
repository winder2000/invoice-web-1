'use client'

import { useActionState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Loader2 } from 'lucide-react'
import { loginSchema, type LoginSchema } from '@/lib/schemas/auth'
import { loginAction, type LoginActionState } from './actions'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'

const initialState: LoginActionState = {
  success: false,
}

/**
 * 관리자 로그인 폼
 * React Hook Form(클라이언트 검증) + Server Action(서버 검증)을 함께 사용
 */
export function LoginForm() {
  // React 19: useActionState로 Server Action 상태 관리
  const [state, formAction, isPending] = useActionState(
    loginAction,
    initialState
  )

  const form = useForm<LoginSchema>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      password: '',
    },
  })

  return (
    <Form {...form}>
      <form action={formAction} className="space-y-6">
        <FormField
          control={form.control}
          name="password"
          render={({ field }) => (
            <FormItem>
              <FormLabel>관리자 비밀번호</FormLabel>
              <FormControl>
                <Input
                  type="password"
                  placeholder="비밀번호를 입력하세요"
                  autoComplete="current-password"
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* 서버 액션 에러 메시지 */}
        {state.message && !state.success && (
          <p className="text-destructive text-sm" role="alert">
            {state.message}
          </p>
        )}

        <Button type="submit" className="w-full" disabled={isPending}>
          {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          로그인
        </Button>
      </form>
    </Form>
  )
}
