# 모바일 청첩장

Next.js 15 (App Router) · TypeScript · Tailwind CSS v4 · Framer Motion · Supabase · Vercel

모바일(390px 기준) 청첩장입니다. 데스크톱에서는 가운데에 430px 폭의 모바일 프레임으로 보입니다.

```
표지 → 인사말 → 예식 일시(달력·D-Day·캘린더 저장) → 갤러리 → 오시는 길
→ 마음 전하실 곳(계좌) → 참석 의사(RSVP) → 방명록 → 공유
```

## 빠른 시작

```bash
npm install
npm run dev          # http://localhost:3000
```

Supabase를 설정하지 않아도 동작합니다. RSVP와 방명록만 "준비 중입니다."로 표시됩니다.

---

## 1. 콘텐츠 바꾸기

**고칠 곳은 두 군데뿐입니다:** `src/data/wedding.ts`와 `public/images/`. 컴포넌트는 건드리지 않아도 됩니다.

### `src/data/wedding.ts`

| 항목 | 내용 |
|---|---|
| `groom`, `bride` | 국문·영문 이름, 부모님 성함, 관계(`장남`, `차녀` 등). 고인이면 `fatherDeceased: true` / `motherDeceased: true` → 이름 앞에 `故` 표시 |
| `date` | ISO 형식, **반드시 `+09:00` 포함**. 예: `"2027-05-15T12:30:00+09:00"` |
| `venue` | 예식장 이름, 홀, 도로명 주소, 위도·경도(`lat`, `lng`), 전화번호(선택) |
| `greeting` | 인사말 문단 배열. 문단 안 줄바꿈은 `\n` |
| `transport` | 지하철·버스·주차 안내(각각 문자열 배열) |
| `accounts` | 신랑측·신부측 계좌. `label`은 "신랑", "신랑 아버지" 등. 번호는 하이픈 포함 그대로(복사도 그대로 됨) |
| `gallery` | 사진 목록. **`width`, `height`는 실제 픽셀 크기**로 적어 주세요. 세로가 더 긴 사진은 그리드에서 자동으로 2칸 높이가 됩니다 |
| `cover` | 표지 사진 경로와 대체 텍스트 |
| `og` | 카카오톡·문자 공유 미리보기 제목, 설명, 이미지(1200×630) |
| `copy` | 섹션 제목, 버튼 이름, 토스트 문구 등 화면의 모든 고정 문구 |

**좌표 찾는 법:** 구글 지도에서 예식장 건물을 우클릭하면 메뉴 맨 위에 `37.52xx, 127.04xx` 형태로 위도·경도가 나옵니다. 클릭하면 복사됩니다.

### `public/images/`

```
public/images/
├─ cover.jpg            표지 (세로 4:5 비율 권장, 긴 변 1500px 안팎)
├─ og.jpg               공유 미리보기 (정확히 1200×630)
└─ gallery/01.jpg …     갤러리 (긴 변 1600px 안팎이면 충분)
```

- 파일명과 개수는 자유입니다. `wedding.ts`의 `gallery` 목록만 맞춰 주세요.
- 원본이 커도 `next/image`가 기기에 맞는 크기의 AVIF/WebP로 변환해 보냅니다. 다만 업로드 용량과 빌드 시간을 생각해 너무 큰 원본(10MB 이상)은 줄여 두는 게 좋습니다.
- 지금 들어 있는 사진은 모두 [picsum.photos](https://picsum.photos)의 샘플입니다.

---

## 2. Supabase 설정 (RSVP·방명록)

1. [supabase.com](https://supabase.com)에서 새 프로젝트를 만듭니다(무료 플랜으로 충분).
2. **SQL Editor**에 [`supabase/schema.sql`](supabase/schema.sql)을 붙여 넣고 실행합니다.
   - `rsvp`, `guestbook` 테이블이 만들어지고 RLS가 켜집니다.
   - 정책(policy)은 일부러 만들지 않습니다. 따라서 공개 키(anon key)로는 아무것도 읽거나 쓸 수 없고, 서버의 API 라우트만 서비스 롤 키로 접근합니다.
3. **Project Settings → API**에서 두 값을 복사합니다.
   - `Project URL` → `SUPABASE_URL`
   - `service_role` 키 → `SUPABASE_SERVICE_ROLE_KEY`
4. 로컬에서 쓸 때는 `.env.example`을 `.env.local`로 복사하고 값을 채웁니다.

```bash
cp .env.example .env.local
```

> ⚠️ `SUPABASE_SERVICE_ROLE_KEY`는 모든 데이터를 읽고 쓸 수 있는 키입니다. 이름에 `NEXT_PUBLIC_`을 붙이지 마세요. Git에 올리지도 마세요(`.env.local`은 이미 `.gitignore`에 들어 있습니다).

### 응답 확인하기

Supabase 대시보드의 **Table Editor**에서 `rsvp` 테이블을 보면 됩니다. CSV로도 내려받을 수 있습니다.

| 컬럼 | 값 |
|---|---|
| `side` | `groom`(신랑측) / `bride`(신부측) |
| `attending` | 참석 여부 |
| `meal` | `yes` / `no` / `undecided` (불참이면 비어 있음) |
| `companions` | 본인을 제외한 동행 인원 |

방명록 글은 하객이 비밀번호로 직접 지울 수 있습니다. 관리자는 Table Editor에서 행을 바로 지우면 됩니다. 비밀번호는 원문이 아니라 scrypt 해시로만 저장됩니다.

---

## 3. Vercel 배포

1. 이 폴더를 GitHub 저장소에 올립니다.
2. [vercel.com](https://vercel.com) → **Add New → Project** → 저장소를 고르면 Next.js로 자동 인식됩니다.
3. **Environment Variables**에 다음을 넣습니다.

   | 이름 | 값 |
   |---|---|
   | `SUPABASE_URL` | Supabase Project URL |
   | `SUPABASE_SERVICE_ROLE_KEY` | Supabase service_role 키 |
   | `NEXT_PUBLIC_SITE_URL` | (선택) 최종 주소. 예: `https://our-wedding.vercel.app` 또는 연결한 도메인 |

4. **Deploy**를 누릅니다.

### 공유 미리보기(OG) 주의사항

- OG 이미지와 URL은 **빌드할 때** 정해집니다.
  - `NEXT_PUBLIC_SITE_URL`이 없으면 Vercel의 프로덕션 도메인(`VERCEL_PROJECT_PRODUCTION_URL`)을 씁니다.
  - 그것도 없으면 `wedding.ts`의 `og.url`을 씁니다.
  - 도메인을 바꿨다면 환경변수를 고친 뒤 **다시 배포**하세요.
- **카카오톡은 미리보기를 캐시합니다.** 이미지나 문구를 바꿨는데 예전 미리보기가 나오면 [카카오 공유 디버거](https://developers.kakao.com/tool/debugger/sharing)에 주소를 넣고 "캐시 초기화"를 누르세요.
- 페이스북 계열은 [Sharing Debugger](https://developers.facebook.com/tools/debug/)에서 같은 작업을 할 수 있습니다.

---

## 4. 개발·검증

```bash
npm run dev         # 개발 서버
npm run build       # 프로덕션 빌드
npm run lint        # ESLint
npm run typecheck   # tsc --noEmit
npm test            # Playwright (먼저 npm run build 필요)
```

처음 테스트할 때는 브라우저를 설치합니다: `npx playwright install chromium`.

`npm test`는 세 가지 서버를 자동으로 띄웁니다.

| 서버 | 용도 |
|---|---|
| `:3100` | 환경변수 없음 → "준비 중" 상태, 정적 섹션, OG 검증 |
| `:3101` | 테스트용 가짜 Supabase(`tests/fake-supabase.mjs`)에 연결 → RSVP·방명록 전체 흐름 검증 |
| `:54329` | 가짜 Supabase 서버 (외부 패키지 없이 Node 내장 모듈로 동작) |

- 실제 Supabase 프로젝트에는 아무것도 쓰지 않습니다.
- `.env.local`에 실제 키가 있어도 테스트는 실제 DB에 접속하지 않습니다(`:3100`은 `SUPABASE_DISABLED=1`, `:3101`은 가짜 서버 주소로 덮어씀).
- 섹션별 스크린샷은 `tests/screenshots/`에 저장됩니다.

---

## 폴더 구조

```
src/
├─ app/
│  ├─ layout.tsx              폰트, OG 메타데이터, 모바일 프레임, 토스트
│  ├─ page.tsx                섹션 조립
│  ├─ globals.css             색상 토큰(@theme), 타이포, 공용 버튼·입력 스타일
│  └─ api/
│     ├─ rsvp/route.ts        GET 설정 여부 / POST 참석 의사
│     └─ guestbook/route.ts   GET 목록(커서 페이지) / POST 작성 / DELETE 비밀번호 확인 후 삭제
├─ components/
│  ├─ sections/               Cover, Greeting, Calendar(+Countdown, IcsButton), Gallery(+GalleryLightbox),
│  │                          Location, Account, Rsvp, Guestbook, Share
│  └─ ui/                     FadeIn, Accordion, Toast, CopyButton, SectionTitle, ChoiceGroup
├─ data/wedding.ts            ★ 모든 콘텐츠
└─ lib/                       dday(한국 시간 날짜), ics, clipboard, mapLinks, supabase, password, validation
supabase/schema.sql           테이블·RLS
tests/                        Playwright 스펙, 가짜 Supabase
```

## 참고

- **티맵** 버튼은 앱 URL 스킴(`tmap://`)이라 앱이 없는 기기에서는 아무 동작도 하지 않습니다.
- **복사 버튼**은 카카오톡 같은 인앱 브라우저에서 `navigator.clipboard`가 막히면 `execCommand('copy')`로 다시 시도합니다.
- **모션:** 기기에서 "동작 줄이기"를 켜면 페이드인과 토스트 애니메이션이 모두 꺼집니다.
