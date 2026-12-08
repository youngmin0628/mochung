-- 모바일 청첩장: RSVP·방명록 스키마
-- Supabase 대시보드 > SQL Editor에 붙여 넣고 실행한다.
--
-- 클라이언트(브라우저)는 테이블에 직접 접근하지 않는다.
-- 모든 읽기·쓰기는 Next.js API 라우트가 서비스 롤 키로 처리하며,
-- 서비스 롤은 RLS를 우회하므로 아래에 정책(policy)을 만들지 않는다.
-- → anon/authenticated 키로는 어떤 행도 읽거나 쓸 수 없다.

create extension if not exists pgcrypto; -- gen_random_uuid()

create table if not exists rsvp (
  id uuid primary key default gen_random_uuid(),
  side text not null check (side in ('groom','bride')),
  name text not null,
  attending boolean not null,
  meal text check (meal in ('yes','no','undecided')),
  companions int default 0 check (companions between 0 and 10),
  phone_tail text,
  created_at timestamptz default now()
);

create table if not exists guestbook (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  message text not null check (char_length(message) <= 200),
  password_hash text not null,
  created_at timestamptz default now()
);

-- 방명록 최신순 페이지 조회용
create index if not exists guestbook_created_at_idx on guestbook (created_at desc);

alter table rsvp enable row level security;
alter table guestbook enable row level security;
