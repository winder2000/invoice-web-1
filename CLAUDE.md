# 🤖 Claude Code 개발 지침

**노션 기반 견적서 관리 시스템 MVP** - 노션을 데이터베이스로 활용하여 견적서를 관리하고, 클라이언트가 웹에서 조회 및 PDF 다운로드할 수 있는 시스템

📋 상세 프로젝트 요구사항은 @/docs/PRD.md 참조

## 🛠️ 핵심 기술 스택

- **Framework**: Next.js 15.5.3 (App Router + Turbopack)
- **Runtime**: React 19.1.0 + TypeScript 5
- **Styling**: TailwindCSS v4 + shadcn/ui (new-york style)
- **Forms**: React Hook Form + Zod + Server Actions
- **UI Components**: Radix UI + Lucide Icons
- **External API**: @notionhq/client (Notion API SDK)
- **PDF 생성**: @react-pdf/renderer
- **인증/세션**: jose (JWT) — 관리자 로그인 + Rate Limiting
- **테마**: next-themes (다크모드)
- **Development**: ESLint + Prettier + Husky + lint-staged

## 📚 개발 가이드

- **📋 프로젝트 요구사항 (PRD)**: `@/docs/PRD.md` - 견적서 시스템 상세 명세
- **📁 프로젝트 구조**: `@/docs/guides/project-structure.md`
- **🎨 스타일링 가이드**: `@/docs/guides/styling-guide.md`
- **🧩 컴포넌트 패턴**: `@/docs/guides/component-patterns.md`
- **⚡ Next.js 15.5.3 전문 가이드**: `@/docs/guides/nextjs-15.md`
- **📝 폼 처리 완전 가이드**: `@/docs/guides/forms-react-hook-form.md`
- **🗺️ 로드맵**: `@/docs/ROADMAP.md`
- **👨‍💼 관리자 가이드**: `@/docs/admin-guide.md`
- **🔌 API 문서**: `@/docs/api-documentation.md`
- **🚀 배포 체크리스트**: `@/docs/deployment-checklist.md`

## 🗃️ Notion 연동 핵심 사실

`@/docs/PRD.md`의 구현 예시 코드는 구버전(v1.0 작성 당시) API 방식이라 **실제 코드와 다릅니다.** 실제 연동은 `src/lib/notion.ts`, `src/lib/services/invoice.service.ts`를 기준으로 하세요:

- **Notion API 버전 `2025-09-03`(v5)** 사용 — 데이터베이스 조회 시 `database_id`가 아닌 **`data_source_id`**가 필요 (`getDataSourceId()`로 캐싱된 값을 가져와 사용)
- 목록/검색 조회는 `notion.databases.query`가 아닌 **`notion.dataSources.query`** 사용
- Notion 데이터베이스 프로퍼티명은 **한글 그대로** 사용 (`클라이언트명`, `견적서 번호`, `상태`, `발행일`, `총 금액`, `항목`) — 영문 필드명으로 착각하지 말 것
- 상태값은 `pending`/`approved`/`rejected` ↔ `대기`/`승인`/`거절` 매핑 필요 (`statusMap` 참고)

## 🔑 필수 환경변수

`.env.local.example`을 `.env.local`로 복사 후 값 채우기:

- `NOTION_API_KEY`, `NOTION_DATABASE_ID` — Notion 연동
- `ADMIN_PASSWORD` — 관리자 로그인 (v2.0, 최소 8자)
- `SESSION_SECRET` — JWT 세션 암호화 키 (정확히 32자, `openssl rand -base64 32`로 생성)
- `NEXT_PUBLIC_BASE_URL` — 견적서 링크 생성에 사용

## 🧩 활용 가능한 도구

- **서브에이전트** (`.claude/agents/`): `notion-api-database-expert`, `nextjs-app-developer`, `code-reviewer`, `development-planner`, `starter-cleaner`, `ui-markup-specialist`, `prd-generator`, `prd-validator`
- **커스텀 커맨드**: `/git:commit`(이모지+컨벤셔널 커밋), `/git:pr`, `/git:branch`, `/git:merge`, `/docs:update-roadmap`

## 🧪 E2E 테스트

`tests/e2e/invoice.spec.ts`는 별도 테스트 러너가 아닌 **Playwright MCP 도구로 직접 수행**하는 시나리오 문서입니다. 실행 전 개발 서버(`npm run dev`)와 `.env.local`의 `NOTION_API_KEY`/`NOTION_DATABASE_ID` 설정이 필요합니다.

## ⚡ 자주 사용하는 명령어

```bash
# 개발
npm run dev         # 개발 서버 실행 (Turbopack)
npm run build       # 프로덕션 빌드
npm run check-all   # 모든 검사 통합 실행 (권장)

# UI 컴포넌트
npx shadcn@latest add button    # 새 컴포넌트 추가
```

## ✅ 작업 완료 체크리스트

```bash
npm run check-all   # 모든 검사 통과 확인
npm run build       # 빌드 성공 확인
```

💡 **상세 규칙은 위 개발 가이드 문서들을 참조하세요**
