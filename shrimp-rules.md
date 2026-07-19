# 프로젝트 개발 규칙

## 프로젝트 개요

**노션 기반 견적서 관리 시스템 (v2.0)** - 노션을 데이터베이스로 활용해 견적서를 관리하고, 클라이언트가 웹에서 조회·PDF 다운로드하며, 관리자가 별도 인증 후 견적서 목록/링크를 관리하는 시스템

### 핵심 기술 스택

- **프레임워크**: Next.js 15.5.3 (App Router + Turbopack)
- **런타임**: React 19.1.0 + TypeScript 5
- **스타일링**: TailwindCSS v4 + shadcn/ui (new-york), next-themes (다크모드)
- **폼**: React Hook Form + Zod + Server Actions
- **외부 API**: @notionhq/client v5 (`notionVersion: '2025-09-03'`)
- **인증**: jose(JWT 세션) + 자체 비밀번호 검증
- **PDF**: @react-pdf/renderer
- **Rate Limiting**: 자체 in-memory 구현

### 현재 범위 (v1.0 MVP와 달리 모두 구현됨)

- 견적서 조회 페이지 (`/invoice/[id]`), PDF 다운로드
- 관리자 인증 (`/admin-login`), 관리자 대시보드 (`/admin`, `/admin/invoices`)
- 견적서 검색/필터/정렬/페이지네이션, 링크 복사·공유
- API Rate Limiting, 다크모드

**주의**: `docs/PRD.md`, `docs/guides/*.md`의 일부 예시 코드는 v1.0 MVP 작성 당시 기준이라 아래 실제 구현과 다를 수 있다. 코드를 작성할 때는 이 문서와 실제 소스 파일을 우선한다.

---

## 프로젝트 구조 규칙

### 실제 디렉토리 구조

```
src/
├── middleware.ts          # /admin/*, /api/* 보호 (루트 아님, src/ 하위)
├── app/
│   ├── page.tsx            # /invoice/guide로 redirect
│   ├── (auth)/admin-login/ # 관리자 로그인 (route group, URL prefix 없음)
│   ├── admin/               # 관리자 대시보드 (middleware + layout 이중 인증)
│   │   ├── layout.tsx        # getSession() 재검증
│   │   ├── actions.ts         # logoutAction
│   │   └── invoices/           # 목록/검색/필터
│   ├── invoice/[id]/         # 공개 견적서 조회
│   ├── invoice/guide/        # 안내 페이지
│   └── api/generate-pdf/     # PDF 생성 Route Handler
├── components/
│   ├── admin/     # kebab-case 파일 (admin-header.tsx 등)
│   ├── invoice/   # PascalCase 파일 (InvoiceHeader.tsx 등) — barrel export(index.ts) 있음
│   ├── layout/    # container.tsx, footer.tsx
│   ├── pdf/       # InvoiceTemplate.tsx (react-pdf 문서 정의)
│   ├── providers/ # theme-provider.tsx
│   ├── theme-toggle.tsx  # 폴더 아님, components/ 루트 파일
│   └── ui/        # shadcn/ui 컴포넌트
├── lib/
│   ├── auth/          # session.ts(JWT), password.ts(비밀번호 검증)
│   ├── services/       # invoice.service.ts (Notion 조회·검색 핵심 로직)
│   ├── utils/            # link-generator.ts, notion-parser.ts
│   ├── env.ts, notion.ts, cache.ts, constants.ts, format.ts,
│   │   logger.ts, mock-data.ts, rate-limit.ts, utils.ts
├── hooks/use-clipboard.ts
└── types/  # auth.ts, invoice.ts, notion.ts, pdf.ts
```

### 파일 네이밍 — 폴더별로 다른 기존 관행을 그대로 따를 것

- `src/components/admin/**`: **kebab-case** 파일명 (`invoice-table.tsx`) — 새 admin 컴포넌트도 kebab-case 유지
- `src/components/invoice/**`: **PascalCase** 파일명 (`InvoiceTable.tsx`) — 새 invoice 관련 컴포넌트도 PascalCase 유지
- 그 외 (`lib/`, `hooks/`, `types/`, `layout/`, `pdf/`, `providers/`, `ui/`): kebab-case
- ❌ **금지**: 두 컨벤션을 임의로 통일하려는 대규모 리네이밍 시도 (기존 관행이며 의도적 분리 아님, 별도 지시 없이 손대지 말 것)

### 경로 별칭 사용 필수

```typescript
// ✅ import { Button } from '@/components/ui/button'
// ❌ import { Button } from '../../../components/ui/button'
```

---

## 인증 / 관리자 세션 규칙

### 로그인 흐름 (파일 3개 연쇄)

1. `src/app/(auth)/admin-login/page.tsx` (`'use client'`) — 로그인 폼 UI
2. `src/app/(auth)/admin-login/actions.ts` (`'use server'`) — `loginAction`: `lib/auth/password.ts`의 `verifyPassword()`로 검증 후 `lib/auth/session.ts`의 `createSession()` 호출
3. `src/lib/auth/session.ts` — `createSession()`이 jose로 JWT 발급, 쿠키 `admin_session`에 저장 (httpOnly, 7일 만료, prod에서 secure)

### ⚠️ 중요: 세션 검증 로직이 두 곳에 중복 존재

- `src/lib/auth/session.ts`의 `getSession()` — Node.js 런타임(Server Component/Action)에서 사용
- `src/middleware.ts` — Edge Runtime 제약으로 `session.ts`를 import하지 않고 **jose 검증 로직을 자체 재구현**

**`session.ts`의 JWT 생성/검증 로직(alg, 쿠키명, payload 구조 등)을 변경하면 반드시 `src/middleware.ts`의 동일 로직도 함께 수정할 것.** 한쪽만 고치면 관리자 라우트 접근이 깨진다.

### 관리자 라우트 추가 시

- `matcher: ['/api/:path*', '/admin/:path*']` (`src/middleware.ts`)에 이미 포함되므로 `/admin/*` 하위 신규 라우트는 자동 보호됨
- `src/app/admin/layout.tsx`가 `getSession()`으로 한 번 더 재검증 (미들웨어 우회 방어) — 새 admin 하위 레이아웃을 만들 때도 이 이중 검증 패턴 유지
- 로그아웃은 `src/app/admin/actions.ts`의 `logoutAction` (`deleteSession()` 호출) 패턴을 따를 것

---

## Notion API 통합 규칙 (v5, `docs/PRD.md` 예시 코드와 다름)

### 클라이언트 및 데이터소스 ID

- `src/lib/notion.ts`: `notion` 인스턴스는 `notionVersion: '2025-09-03'`로 고정
- **`database_id`로 직접 쿼리 금지.** 반드시 `getDataSourceId()`로 `data_source_id`를 조회(모듈 내 캐싱됨)한 뒤 사용
- 목록/검색은 `notion.databases.query`가 아닌 **`notion.dataSources.query`** 사용

### 프로퍼티명은 한글 그대로 사용

- Notion 데이터베이스 프로퍼티: `클라이언트명`, `견적서 번호`, `상태`, `발행일`, `총 금액`, `항목`
- 상태값 매핑: `pending`/`approved`/`rejected` ↔ `대기`/`승인`/`거절` — `src/lib/constants.ts`의 `KOREAN_TO_STATUS_MAP` 재사용, 새 매핑 하드코딩 금지

### 조회 파이프라인 (신규 조회 함수 추가 시 이 체인을 따를 것)

```
src/lib/services/invoice.service.ts   (Notion API 호출 + withRetry 지수 백오프)
  → src/lib/utils/notion-parser.ts      (transformNotionToInvoice: Notion 응답 → 도메인 타입)
  → src/lib/cache.ts                     (unstable_cache 60초 캐싱 + in-memory dedup)
  → 최종 export: getOptimizedInvoice() 를 페이지에서 사용
```

- 단건 조회는 `getOptimizedInvoice()`를 사용할 것 (캐싱+dedup 미적용된 `getInvoiceFromNotion()`을 페이지에서 직접 호출하지 말 것)
- `src/lib/services/invoice.service.ts`는 418줄로 300줄 제한을 이미 초과한 기존 파일이다. **이 파일을 임의로 분할하지 말 것** — 별도 리팩터링 지시가 있을 때만 손댈 것. 신규 작성 파일에만 300줄 제한 적용.

---

## 환경 변수 관리

### `src/lib/env.ts` Zod 스키마 (전체 8개 필드)

| 변수                   | 규칙                                                                             |
| ---------------------- | -------------------------------------------------------------------------------- |
| `NODE_ENV`             | enum, 기본 `development`                                                         |
| `VERCEL_URL`           | optional                                                                         |
| `NEXT_PUBLIC_APP_URL`  | optional url                                                                     |
| `NEXT_PUBLIC_BASE_URL` | url, 기본 `http://localhost:3000` — 견적서 링크 생성(`link-generator.ts`)에 사용 |
| `NOTION_API_KEY`       | `secret_` 또는 `ntn_` 접두사 필수                                                |
| `NOTION_DATABASE_ID`   | 정확히 32자                                                                      |
| `ADMIN_PASSWORD`       | 최소 8자                                                                         |
| `SESSION_SECRET`       | 정확히 32자 (`openssl rand -base64 32`로 생성)                                   |

- 프로덕션에서 약한 `ADMIN_PASSWORD`("admin1234" 등) 또는 기본 `SESSION_SECRET` 사용 시 부팅 시 throw하는 검증 로직이 있음 — 이 검증을 우회/제거하는 수정 금지
- 새 환경변수 추가 시: `.env.local.example` + `envSchema`(`src/lib/env.ts`) + `env` 파싱 객체 3곳 동시 수정 필수
- 클라이언트에서 환경변수 직접 접근(`process.env.X`) 금지 — 항상 `env` 객체 경유

---

## PDF 생성 규칙

### 파이프라인 (3개 파일 연쇄, 신규 PDF 필드 추가 시 전부 동기화)

```
src/components/pdf/InvoiceTemplate.tsx   (react-pdf Document/Page 정의, NotoSansKR 폰트)
  → src/app/api/generate-pdf/route.ts      (POST: pdf().toBlob() → Buffer, sanitizeFilename)
  → src/components/invoice/PDFDownloadButton.tsx  (클라이언트 트리거, fetch 호출)
```

- 날짜/통화 포맷은 `src/lib/format.ts`의 `formatDate`/`formatCurrency` 재사용 (PDF 템플릿에서 새 포맷 함수 만들지 말 것)
- 파일명은 `sanitizeFilename()` 통과 필수 (한글/특수문자 포함 가능성)

---

## Rate Limiting 규칙

- `src/lib/rate-limit.ts`: in-memory `Map` 기반 `checkRateLimit(identifier, limit, windowMs)`, 기본 분당 10회
- `src/middleware.ts`에서 `/api/*` 전체에 IP(`x-forwarded-for`/`x-real-ip`) 기준 적용, 429 응답 시 `Retry-After`/`X-RateLimit-*` 헤더 포함
- 새 API Route를 `src/app/api/` 아래 추가하면 matcher(`/api/:path*`)에 의해 **자동으로 Rate Limiting이 적용됨** — 별도 설정 불필요, 단 한도를 다르게 하려면 `middleware.ts` 수정 필요
- in-memory 구현이므로 서버리스 다중 인스턴스 환경에서는 인스턴스별로 카운트가 분리됨을 인지할 것 (별도 지시 없이 Redis 등으로 교체 금지)

---

## 다크모드 / 스타일링 규칙

- `next-themes` 사용, `src/components/providers/theme-provider.tsx`가 `layout.tsx`에서 전역 적용
- `src/app/globals.css`에 OKLCH 기반 시맨틱 색상 변수가 `:root`/`.dark` 양쪽에 전부 정의되어 있음 — **새 색상이 필요하면 반드시 두 블록에 함께 추가**, 한쪽만 추가 금지
- ❌ 금지: 하드코딩 색상(`bg-white`, `text-black`, `dark:bg-black` 등), 인라인 스타일
- ✅ 필수: `bg-background`, `text-foreground` 등 시맨틱 변수 + `cn()` 함수로 클래스 조합
- shadcn/ui 신규 컴포넌트는 `npx shadcn@latest add [name]`으로 추가 (수동 작성 금지)

---

## 폼 처리 규칙

- React Hook Form + Zod + Server Actions 조합 유지 (`useActionState`로 서버 상태 관리)
- Zod 스키마는 서버-클라이언트 이중 검증에 사용 (스키마 파일 하나를 양쪽에서 import)
- Server Action에서 반드시 `safeParse`로 재검증 (클라이언트 검증을 신뢰하고 생략 금지)

---

## Next.js 15 필수 규칙

- App Router만 사용, Pages Router/`getServerSideProps`/`getStaticProps` 금지
- `params`, `searchParams`, `cookies()`, `headers()`는 반드시 `await`
- Server Component 기본, 상호작용 필요 시에만 `'use client'`

---

## 테스트

- `tests/e2e/invoice.spec.ts`는 **실행 가능한 자동화 테스트가 아니다** — `export {}`만 있는, Playwright MCP 도구로 수동 구동하는 시나리오 주석 문서 (정상조회/PDF다운로드/404/성능/캐싱·Dedup/Rate Limiting 6개 시나리오)
- `package.json`에 test 스크립트나 Playwright 러너 의존성 없음 — `npm test`류 명령을 찾거나 임의로 만들지 말 것
- 브라우저 동작 검증이 필요하면 Playwright MCP 도구(`browser_navigate`, `browser_snapshot` 등)로 해당 시나리오 문서를 참고해 수행

---

## 다중 파일 조정 규칙

### Notion 조회 로직 변경 시

1. `src/lib/services/invoice.service.ts` — API 호출/재시도
2. `src/lib/utils/notion-parser.ts` — 응답 변환
3. `src/types/notion.ts` — 프로퍼티 타입/타입가드 (`isInvoicePage`, `isItemPage`)
4. `src/lib/cache.ts` — 캐싱 대상 함수 시그니처 일치 확인

### 관리자 인증/세션 로직 변경 시

1. `src/lib/auth/session.ts` (Node 런타임)
2. `src/middleware.ts` (Edge 런타임, 중복 구현 — 반드시 동기화)
3. `src/types/auth.ts` (`SessionPayload` 타입)

### 새 환경변수 추가 시

1. `.env.local.example`
2. `src/lib/env.ts` (`envSchema` + 파싱 객체)
3. 필요 시 프로덕션 약한 값 검증 로직

### PDF 필드 추가/변경 시

1. `src/components/pdf/InvoiceTemplate.tsx`
2. `src/app/api/generate-pdf/route.ts`
3. `src/types/pdf.ts`, `src/types/invoice.ts`

### 다크모드 색상 추가 시

1. `src/app/globals.css`의 `:root` 블록
2. 같은 파일의 `.dark` 블록 (누락 금지)

---

## 금지사항

### 절대 금지

- Pages Router / `getServerSideProps` / `getStaticProps` 사용
- `params`/`searchParams` 동기 접근
- Notion 조회 시 `database_id` 직접 사용 (반드시 `getDataSourceId()` 경유)
- Notion 프로퍼티명을 영문으로 임의 변경 (한글 그대로 사용)
- `session.ts` 또는 `middleware.ts` 중 한쪽만 세션 로직 수정
- 하드코딩된 색상 클래스, 인라인 스타일
- 클라이언트에서 `process.env` 직접 접근
- `src/lib/env.ts`의 프로덕션 약한 값 검증(throw) 로직 제거

### 지양 (별도 지시 없이 하지 말 것)

- `src/components/admin`과 `src/components/invoice`의 파일 네이밍 컨벤션 통일 시도
- `src/lib/services/invoice.service.ts`(418줄) 임의 분할
- Rate Limiting을 in-memory에서 외부 저장소로 교체
- `tests/e2e/invoice.spec.ts`를 실제 테스트 러너용 코드로 임의 전환

---

## 코드 품질 체크리스트

### 개발 완료 후 필수 실행

```bash
npm run check-all   # typecheck + lint + format:check
npm run build        # 빌드 테스트
```

### 컴포넌트 작성 후 확인

- [ ] 해당 폴더의 기존 파일 네이밍 컨벤션(kebab-case vs PascalCase) 따름
- [ ] Server/Client Component 적절히 분리
- [ ] 시맨틱 색상 변수 사용, 하드코딩 색상 없음
- [ ] 신규 파일은 300줄 이하

---

## AI Agent 결정 트리

### Notion 데이터 조회/변경 기능 추가 시

1. 기존 `getOptimizedInvoice()` / `getInvoicesFromNotion()` / `searchInvoices()`로 커버 가능한가?
   - YES → 기존 함수 재사용/확장
   - NO → `invoice.service.ts`에 함수 추가, 동일 패턴(`withRetry`, `data_source_id`, 한글 프로퍼티) 따름
2. 새 Notion 필드가 필요한가?
   - YES → `src/types/notion.ts`(프로퍼티 타입) → `notion-parser.ts`(변환) → `src/types/invoice.ts`(도메인 타입) 순서로 추가

### 관리자 기능 추가 시

1. 인증이 필요한 페이지인가?
   - YES → `src/app/admin/` 하위에 배치 (미들웨어가 자동 보호), `layout.tsx`의 `getSession()` 패턴 유지
   - NO → `src/app/` 최상위 또는 `invoice/`에 배치
2. 새 API가 필요한가?
   - `src/app/api/` 하위 생성 시 Rate Limiting은 미들웨어가 자동 적용됨 (별도 설정 불필요)

### 새 페이지 추가 시

1. Server Component로 시작 가능? → YES면 Server Component, 상호작용 필요시만 `'use client'`
2. 폼 처리 필요? → React Hook Form + Zod + Server Actions 패턴
3. PDF 출력 필요? → `components/pdf/` + `api/generate-pdf/` 패턴 재사용

### 파일 수정 시 공통

1. 수정 전 반드시 기존 파일 읽기
2. 같은 폴더의 인접 파일과 네이밍/구조 패턴 일치 확인
3. import 경로 별칭(`@/`) 사용 확인

---

**📝 문서 버전**: v2.0
**📅 갱신일**: 2026-07-19
**🎯 목표**: AI Agent가 v2.0 코드베이스(관리자 인증, Notion v5, Rate Limiting, 다크모드 포함) 기준으로 즉시 실행 가능한 프로젝트별 규칙 제공
