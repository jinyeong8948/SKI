# 결온 (GYEOL-ON) — 한의학 체질 기반 맞춤형 피부관리 및 생활습관 가이드 웹앱 (PRD v2)

개인 피부관리샵 고객 상담 및 지속적인 홈케어 모니터링을 위한 **PWA 기반 맞춤형 피부관리 웹 애플리케이션**입니다.
통합 기획 및 구현 기준 문서는 [`docs/PRD_v2.md`](./docs/PRD_v2.md)에 포함되어 있습니다.

## 주요 구현 기능

- **신규 8대 피부 타입(T1~T8) & 3층 가중치 판별 엔진 (`src/domain/scoring/`):**
  - 체질 기저(30%: 사상·8체질 및 미인지 시 7문항 간이문진) + 피부 증상·자가진단(40%) + 생활·환경·호르몬 보정(30%)
  - 호르몬·생애주기(황체기/생리/배란/여포/임신·준비·수유/갱년기) 및 신규 3대 지표(주거환경, 배변 주기, 하루 좌식 시간) 반영, 미응답(`선택 안 함`)·남성 보정치 `0` 처리
  - 이론 최대치 대비 0~100 정규화, 1순위 기본 확정 + 2·3순위(60점 이상 & 1순위와 20점 이내 편차) 복합 도출
- **4단계 진단 설문 위저드 (`/assessment`):**
  - `localStorage` 자동 임시 저장, 조건부 여성 건강·호르몬 섹션(남성 숨김, 별도 선택 동의, 원장 공유 토글), `사용 중인 제품/성분 잘 모름` 즉시 건너뛰기 분기
- **8대 맞춤형 솔루션 리포트 (`/report/[id]` & `/report/compare`):**
  - 1순위 임신·수유 안전 규칙 > 2순위 `T5` 장벽 보호 우선 규칙 > 3순위 복합 타입 병합
  - 8대 솔루션 탭(생활습관, 각질제거, 식습관, 수분 섭취, 셀프 마사지, 성분·중립 제품 매칭, 중단할 제품 체크리스트, 조심할 생활습관)
  - 알러지/부작용 성분 + 임신·준비·수유 금기 성분(`contraindicated`) **2중 Hard Blacklist** 0건 배제
- **피부 개선 트래커 (`/tracker`):**
  - 5점 척도 + 갱년기 활성 고객 한정 `안면 상열·홍조` 5점 척도, 주기 자동 프리필, Recharts 시계열 + 생리주기 `<ReferenceArea>` 오버레이, 계절·6주(42일)·생애주기 변경 재진단 배너
- **프라이버시 & 마이페이지 (`/mypage`):**
  - `share_with_admin` 즉시 토글(비공개 임신·수유 고객 구두 고지 배너 연계), 호르몬 정보 원클릭 Hard Delete(3개 테이블 동시 삭제/익명화), 고객 전용 화장품/전성분 사진 보관함
- **샵 관리자 대시보드 (`/admin`):**
  - 공유 허용(`share_with_admin = true`) 고객 최상단 안전 경고 배지(`[임신 중]`/`[수유 중]`/`[갱년기 상열]`), 1:1 시술·홈케어 코멘트 발행, 중립 제품·성분 안전 등급·8대 가이드·판별 가중치 CRUD
- **11개 테이블 Supabase 스키마 & Dual-Mode 어댑터:**
  - `supabase/migrations/`(11개 테이블 + RLS + Private Storage + `delete_my_hormonal_data` RPC) 및 `supabase/seed.sql`
  - 환경변수 미설정 시에도 로컬 영속 저장소(`.local-data/db.json`)로 즉시 실행 및 체험 가능

---

## 로컬 실행 및 데모 체험

```bash
npm install
npm run dev
```

브라우저에서 `http://localhost:3000/login`으로 접속하면 Supabase 키 없이도 아래 5가지 페르소나를 원클릭으로 전환해 체험할 수 있습니다 (비밀번호: `demo1234!`):

| 계정 이메일 | 역할 / 페르소나 | 주요 확인 시나리오 |
| :--- | :--- | :--- |
| `customer@hanbang-skin.demo` | 김서연 (일반 고객) | 6주 경과 재진단 배너, 주기 오버레이 차트, 원장 상담 코멘트 |
| `pregnant@hanbang-skin.demo` | 박지민 (임신 중기 · 공유 ON) | 금기 성분 0건 배제, 임신 안전 마사지/각질 대체, 원장 `[임신 중]` 배지 |
| `private-mom@hanbang-skin.demo` | 이수진 (수유 중 · 공유 OFF) | DB RLS 원장 열람 차단, 고객 앱 구두 고지 안내 배너 |
| `menopause@hanbang-skin.demo` | 최미경 (갱년기 진행 중) | 트래커 안면 상열 5점 척도, 상열·건조 8대 솔루션 |
| `admin@hanbang-skin.demo` | 윤지혜 원장 (관리자) | 고객 차트 안전 배지, 시술 상담 발행, 제품·성분·가중치 CRUD |

---

## Supabase 연동 가이드 (운영 환경)

1. `.env.example`을 복사해 `.env.local`을 생성하고 프로젝트 키를 입력합니다:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=...
   NEXT_PUBLIC_SUPABASE_ANON_KEY=...
   SUPABASE_SERVICE_ROLE_KEY=...
   ```
2. Supabase SQL Editor 또는 CLI로 아래 순서대로 마이그레이션과 시드를 적용합니다:
   - `supabase/migrations/0001_initial_schema.sql`
   - `supabase/migrations/0002_rpc_delete_hormonal_data.sql`
   - `supabase/seed.sql`

---

## 테스트 및 검증 명령어

```bash
npm test          # Vitest 도메인·안전필터링·프라이버시/RLS 단위 테스트
npx tsc --noEmit  # TypeScript 정적 타입 검사
npm run lint      # ESLint 검사
npm run build     # Next.js 프로덕션 빌드
npm run test:e2e  # Playwright 모바일/데스크톱 E2E 테스트
```
