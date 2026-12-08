import { NextResponse } from "next/server";
import { hashPassword, verifyPassword } from "@/lib/password";
import { getSupabase } from "@/lib/supabase";
import { parseGuestbook, parseGuestbookDelete, type GuestbookEntry } from "@/lib/validation";

export const dynamic = "force-dynamic";

const PAGE_SIZE = 10;
/** 응답에는 절대 password_hash를 포함하지 않는다 */
const PUBLIC_COLUMNS = "id,name,message,created_at";

/**
 * 목록: 최신순 10개. ?before=<created_at>을 주면 그보다 오래된 10개(더 보기).
 * 오프셋 대신 커서를 써서, 그 사이 새 글이 올라와도 중복·누락이 없다.
 */
export async function GET(req: Request) {
  const supabase = getSupabase();
  if (!supabase) return NextResponse.json({ configured: false, entries: [], hasMore: false });

  const before = new URL(req.url).searchParams.get("before");
  let query = supabase
    .from("guestbook")
    .select(PUBLIC_COLUMNS)
    .order("created_at", { ascending: false })
    .limit(PAGE_SIZE + 1);
  if (before) {
    if (Number.isNaN(Date.parse(before))) {
      return NextResponse.json({ error: "invalid_before" }, { status: 400 });
    }
    query = query.lt("created_at", before);
  }

  const { data, error } = await query;
  if (error) {
    console.error("[guestbook] select failed:", error.message);
    return NextResponse.json({ error: "db_error" }, { status: 500 });
  }

  const rows = (data ?? []) as GuestbookEntry[];
  return NextResponse.json({
    configured: true,
    entries: rows.slice(0, PAGE_SIZE),
    hasMore: rows.length > PAGE_SIZE,
  });
}

/** 작성 */
export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const parsed = parseGuestbook(body);
  if (!parsed.ok) return NextResponse.json({ error: parsed.error }, { status: 400 });

  const supabase = getSupabase();
  if (!supabase) return NextResponse.json({ error: "not_configured" }, { status: 503 });

  const { name, message, password } = parsed.value;
  const { data, error } = await supabase
    .from("guestbook")
    .insert({ name, message, password_hash: hashPassword(password) })
    .select(PUBLIC_COLUMNS)
    .single();

  if (error || !data) {
    console.error("[guestbook] insert failed:", error?.message);
    return NextResponse.json({ error: "db_error" }, { status: 500 });
  }
  return NextResponse.json({ entry: data as GuestbookEntry }, { status: 201 });
}

/** 삭제: 서버에서 비밀번호 해시를 확인한 뒤 지운다 */
export async function DELETE(req: Request) {
  const body = await req.json().catch(() => null);
  const parsed = parseGuestbookDelete(body);
  if (!parsed.ok) return NextResponse.json({ error: parsed.error }, { status: 400 });

  const supabase = getSupabase();
  if (!supabase) return NextResponse.json({ error: "not_configured" }, { status: 503 });

  const { id, password } = parsed.value;
  const { data, error } = await supabase
    .from("guestbook")
    .select("password_hash")
    .eq("id", id)
    .maybeSingle();

  if (error) {
    console.error("[guestbook] lookup failed:", error.message);
    return NextResponse.json({ error: "db_error" }, { status: 500 });
  }
  if (!data) return NextResponse.json({ error: "not_found" }, { status: 404 });
  if (!verifyPassword(password, (data as { password_hash: string }).password_hash)) {
    return NextResponse.json({ error: "wrong_password" }, { status: 403 });
  }

  const { error: deleteError } = await supabase.from("guestbook").delete().eq("id", id);
  if (deleteError) {
    console.error("[guestbook] delete failed:", deleteError.message);
    return NextResponse.json({ error: "db_error" }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}
