import { NextResponse } from "next/server";
import { getSupabase, isSupabaseConfigured } from "@/lib/supabase";
import { parseRsvp } from "@/lib/validation";

export const dynamic = "force-dynamic";

/** 폼 표시 여부 판단용: Supabase 설정 여부만 알려 준다. */
export async function GET() {
  return NextResponse.json({ configured: isSupabaseConfigured() });
}

/** 참석 의사 저장 */
export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const parsed = parseRsvp(body);
  if (!parsed.ok) return NextResponse.json({ error: parsed.error }, { status: 400 });

  const supabase = getSupabase();
  if (!supabase) return NextResponse.json({ error: "not_configured" }, { status: 503 });

  const { error } = await supabase.from("rsvp").insert(parsed.value);
  if (error) {
    console.error("[rsvp] insert failed:", error.message);
    return NextResponse.json({ error: "db_error" }, { status: 500 });
  }
  return NextResponse.json({ ok: true }, { status: 201 });
}
