import { createClient, type SupabaseClient } from "@supabase/supabase-js";

/**
 * 서버 전용 Supabase 클라이언트(서비스 롤 키). API 라우트에서만 import한다.
 * 환경변수가 없으면 null → RSVP·방명록은 "준비 중"으로 동작한다.
 */
export function getSupabase(): SupabaseClient | null {
  if (!isSupabaseConfigured()) return null;
  const url = process.env.SUPABASE_URL!;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY!;

  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

export function isSupabaseConfigured(): boolean {
  // SUPABASE_DISABLED=1 이면 키가 있어도 "준비 중"으로 동작 (테스트 서버가 .env.local의 실제 DB에 붙지 않도록)
  if (process.env.SUPABASE_DISABLED === "1") return false;
  return Boolean(process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY);
}
