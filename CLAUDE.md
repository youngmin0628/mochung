# CLAUDE.md — 모바일 청첩장 (Modern & Minimal Edition)

## 0. 확정된 결정 사항
- **스택:** Next.js 15 (App Router) + TypeScript + Tailwind CSS + Framer Motion
  - 이유: 카카오톡/문자 공유 미리보기는 서버 HTML의 OG 태그를 읽으므로 SSR/정적 메타데이터가 필요
- **RSVP·방명록 저장소:** Supabase (무료 플랜)
- **배포:** Vercel
- **콘텐츠:** 실제 정보가 오기 전까지 샘플 데이터로 개발. 교체는 `src/data/wedding.ts`와 `public/images/`만 수정하면 끝나야 한다.

## 1. 절대 규칙
- 모든 텍스트·날짜·장소·좌표·계좌·사진 목록·OG 정보는 `src/data/wedding.ts`에서만 관리. 컴포넌트 하드코딩 금지.
- 기준 뷰포트 390px. 데스크톱(≥768px)에서는 최대 너비 430px 모바일 프레임을 중앙 정렬하고 바깥은 `#F2EFE9` 배경.
- 가로 스크롤은 어떤 섹션에서도 0px이어야 한다.
- 요청받지 않은 기능(BGM, 하단 플로팅 바, 꽃잎 애니메이션, 장식 아이콘, 다크모드 등) 추가 금지.
- 패키지는 아래 목록 외에 추가하지 않는다. 꼭 필요하면 먼저 이유를 말하고 승인받는다.

## 2. 패키지
- `framer-motion`: 스크롤 페이드인
- `yet-another-react-lightbox` (+ Zoom 플러그인): 갤러리 라이트박스 스와이프·핀치 줌
- `@supabase/supabase-js`: RSVP·방명록
- `pretendard`: 본문 폰트 / `next/font/google`의 `Cormorant_Garamond`: 영문 세리프
- dev: `@playwright/test`
- 달력, D-Day, `.ics` 생성, 클립보드, 토스트, 아코디언은 라이브러리 없이 직접 구현

## 3. 디렉토리 구조
```
src/
├─ app/
│  ├─ layout.tsx          # 폰트, generateMetadata (OG는 wedding.ts에서)
│  ├─ page.tsx            # 섹션 순서대로 조립
│  ├─ globals.css
│  └─ api/
│     ├─ rsvp/route.ts       # POST 참석 의사
│     └─ guestbook/route.ts  # GET 목록 / POST 작성
├─ components/
│  ├─ sections/  Cover, Greeting, Calendar, Gallery, Location,
│  │             Account, Rsvp, Guestbook, Share
│  └─ ui/        FadeIn, Accordion, Toast(Provider), CopyButton, SectionTitle
├─ data/wedding.ts
└─ lib/  ics.ts, dday.ts, clipboard.ts, mapLinks.ts, supabase.ts
public/images/   cover.jpg, gallery/01.jpg ..., og.jpg (1200x630)
tests/           mobile.spec.ts
```

## 4. 디자인 시스템
- 컬러(Tailwind theme에 토큰으로 등록):
  - `bg` #FAF9F6 / `bg-sub` #F2EFE9
  - `ink` #1C1C1C / `ink-sub` #6E6A63
  - `accent` #8C7A6B / `line` #E5E0D8
- 타이포:
  - 제목·영문: Cormorant Garamond
  - 본문·한글: Pretendard, `letter-spacing: -0.02em`, `line-height: 1.7`
  - 한글 줄바꿈: `word-break: keep-all`
- 레이아웃: 섹션 상하 여백 넉넉히(예: py-24), 1px 헤어라인(`line` 색), 둥근 모서리 최소화
- 모션: `opacity 0→1`, `y 16→0`, duration 0.6s, ease-out, viewport once. 바운스·스케일 금지. `prefers-reduced-motion`이면 모션 끔.

## 5. 데이터 스키마 (`src/data/wedding.ts`)
아래 타입을 export하고 샘플 값을 채운다.
```ts
export type Person = { nameKo: string; nameEn: string; father?: string; mother?: string; relation: '아들' | '딸' | '장남' | '차남' | '장녀' | '차녀' }
export type BankAccount = { holder: string; bank: string; number: string; label: string } // label 예: '신랑', '신랑 아버지'
export const wedding = {
  groom: Person, bride: Person,
  date: string,            // ISO, 예 '2027-05-15T12:30:00+09:00'
  venue: { name: string; hall: string; address: string; lat: number; lng: number; tel?: string },
  greeting: string[],      // 문단 배열
  transport: { subway: string[]; bus: string[]; parking: string[] },
  accounts: { groom: BankAccount[]; bride: BankAccount[] },
  gallery: { src: string; width: number; height: number; alt: string }[],
  cover: { src: string; alt: string },
  og: { title: string; description: string; image: string; url: string },
}
```

## 6. 섹션별 요구사항 & 완료 기준

1. **Cover**: 매거진 표지형. 영문 타이틀(예: "We're getting married"), 신랑·신부 영문/국문 이름, 일시·장소 한 줄 요약, 대표 사진(풀블리드 또는 프레임드). 첫 화면(844px) 안에 핵심 정보가 모두 보일 것. `next/image` priority.
2. **Greeting**: 초대 문구 + 혼주 표기 `아버지 · 어머니 의 아들 이름`. 두 줄(신랑/신부)의 열이 세로로 정렬될 것. 고인 표기 필요 시 이름 앞 `故` 옵션 지원.
3. **Calendar**: 예식 월 7열 달력, 일요일은 accent 또는 sub 색, 예식일은 원형 강조. 실시간 D-Day(일·시·분·초 또는 "D-23"), 당일 "D-Day", 이후 "D+N". `.ics` 저장 버튼(Blob 다운로드, `DTSTART`에 TZID Asia/Seoul, 2시간 길이, LOCATION 포함). **하이드레이션 경고가 없어야 한다**(카운트다운은 클라이언트 마운트 후 렌더).
4. **Gallery**: 정방형/세로형 혼합 그리드(2열, 일부 항목 row-span-2). 탭하면 라이트박스: 좌우 스와이프, 핀치/더블탭 확대, 닫기 버튼, 현재/전체 카운터. 열려 있는 동안 body 스크롤 잠금. 이미지 lazy load.
5. **Location**: 장소명·홀·도로명 주소. 주소 복사 버튼 → 토스트 "주소가 복사되었습니다". 네이버지도·카카오맵·티맵 버튼(`lib/mapLinks.ts`에서 좌표/이름으로 URL 생성; 티맵은 앱 스킴이므로 미설치 시 동작 안 함을 주석으로 명시). 지하철/버스/주차 아코디언(한 번에 하나만 열리지 않아도 됨, 높이 애니메이션).
6. **Account**: "신랑측 / 신부측" 두 아코디언, 기본 접힘. 각 항목: 라벨·은행·계좌번호·예금주 + 복사 버튼 → 토스트 "계좌번호가 복사되었습니다". 복사 문자열은 `은행 계좌번호` 형식(하이픈 유지).
7. **RSVP**: 폼 필드 — 신랑측/신부측(필수), 이름(필수), 참석 여부(참석/불참, 필수), 식사 여부(예/아니오/미정, 참석일 때만 노출), 동행 인원(0~10, 참석일 때만), 연락처 뒷자리(선택). 제출 → `/api/rsvp` → Supabase. 성공/실패 토스트, 중복 제출 방지(버튼 disabled).
8. **Guestbook**: 이름, 메시지(최대 200자, 글자수 표시), 비밀번호(삭제용, 4자 이상). 목록은 최신순 10개 + "더 보기". 삭제는 비밀번호 확인 후 서버에서 처리(비밀번호는 bcrypt 대신 SHA-256 + 솔트로 해시 저장해도 됨; 패키지 추가 없이 `crypto` 사용). XSS: 메시지는 텍스트로만 렌더.
9. **Share**: 링크 복사 버튼 → 토스트 "링크가 복사되었습니다". 지원 브라우저에서는 `navigator.share` 우선, 실패 시 복사로 폴백. OG: `og:title`, `og:description`, `og:image`(절대 URL, 1200x630), `og:url`, `twitter:card=summary_large_image`.

공통: 클립보드는 `navigator.clipboard` 실패 시 `textarea + execCommand` 폴백(인앱 브라우저 대응). 토스트는 화면 하단 중앙, 2초 후 사라짐, 동시에 하나만.

## 7. Supabase
`supabase/schema.sql`을 만들어 아래 테이블과 RLS를 정의한다. 클라이언트는 테이블에 직접 쓰지 않고 API 라우트(서비스 롤 키, 서버 전용)를 거친다.
```sql
create table rsvp (
  id uuid primary key default gen_random_uuid(),
  side text not null check (side in ('groom','bride')),
  name text not null,
  attending boolean not null,
  meal text check (meal in ('yes','no','undecided')),
  companions int default 0 check (companions between 0 and 10),
  phone_tail text,
  created_at timestamptz default now()
);
create table guestbook (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  message text not null check (char_length(message) <= 200),
  password_hash text not null,
  created_at timestamptz default now()
);
alter table rsvp enable row level security;
alter table guestbook enable row level security;
```
- 환경변수: `NEXT_PUBLIC_SITE_URL`, `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` → `.env.example` 제공
- 환경변수가 없을 때도 빌드는 성공하고, RSVP/방명록은 "준비 중" 상태로 표시

## 8. 작업 순서 (각 단계 끝에 멈추고 보고)
1. **스캐폴딩**: 위 구조·패키지 요약을 먼저 보여주고 승인 후 `create-next-app` 실행, Tailwind 토큰·폰트·모바일 프레임·`wedding.ts` 샘플 작성. 샘플 이미지는 placeholder(단색 또는 picsum 다운로드 후 로컬 저장).
2. **정적 섹션**: Cover → Greeting → Calendar → Location → Account → Share
3. **Gallery + Lightbox**
4. **Supabase 연동**: schema.sql, API 라우트, RSVP, Guestbook
5. **마무리**: OG 확인, Lighthouse 모바일(Performance·Accessibility 90+ 목표), README(콘텐츠 교체·Supabase 설정·Vercel 배포 방법)

## 9. 검증 (각 단계 완료 시)
Playwright MCP가 있으면 사용, 없으면 `tests/mobile.spec.ts`로 `npx playwright test` 실행. 뷰포트 `390x844`, `isMobile: true`, `hasTouch: true`.
- [ ] `document.documentElement.scrollWidth <= 390` (가로 스크롤 없음)
- [ ] 각 섹션 스크린샷 저장 후 직접 확인: 한글 단어 중간 줄바꿈 없음, 이름·주소·계좌번호 넘침 없음
- [ ] 주소/계좌/링크 복사 클릭 → 토스트 텍스트 노출, 클립보드 값 일치(`clipboard-read` 권한 부여)
- [ ] 갤러리 이미지 클릭 → 라이트박스 열림, 다음/이전 이동, 닫기 버튼으로 닫힘, 닫힌 뒤 body 스크롤 복구
- [ ] `.ics` 버튼 → 다운로드 이벤트 발생, 파일에 `BEGIN:VEVENT` 포함
- [ ] 콘솔 에러·하이드레이션 경고 0건
- [ ] 데스크톱 1440px에서 중앙 프레임 + 바깥 배경 확인
- [ ] `npm run build`, `npm run lint`, `tsc --noEmit` 통과

## 10. 보고 형식
- 단계별로: 완료한 것 한 줄씩, 검증 결과(통과/실패 항목), 스크린샷 경로, 다음 단계
- 막히거나 해석이 둘 이상이면 추측하지 말고 질문
