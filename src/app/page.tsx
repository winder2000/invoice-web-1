import { redirect } from 'next/navigation'

export default function Home() {
  // 홈페이지 접근 시 관리자 목록 페이지로 리다이렉트
  // 비로그인 상태면 미들웨어가 /admin-login으로 다시 리다이렉트한다
  redirect('/admin/invoices')
}
