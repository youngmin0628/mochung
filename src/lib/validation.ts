/**
 * RSVP·방명록 입력 규칙. API 라우트(서버 검증)와 폼(maxLength 등)이 함께 쓴다.
 */
export const LIMITS = {
  nameMax: 20,
  messageMax: 200,
  passwordMin: 4,
  passwordMax: 64,
  companionsMax: 10,
  phoneTailLength: 4,
} as const;

export type Side = "groom" | "bride";
export type Meal = "yes" | "no" | "undecided";

export type RsvpInput = {
  side: Side;
  name: string;
  attending: boolean;
  meal: Meal | null;
  companions: number;
  phone_tail: string | null;
};

type Result<T> = { ok: true; value: T } | { ok: false; error: string };

const isObject = (v: unknown): v is Record<string, unknown> =>
  typeof v === "object" && v !== null && !Array.isArray(v);

function cleanName(v: unknown): string | null {
  if (typeof v !== "string") return null;
  const name = v.trim().replace(/\s+/g, " ");
  return name.length >= 1 && name.length <= LIMITS.nameMax ? name : null;
}

export function parseRsvp(body: unknown): Result<RsvpInput> {
  if (!isObject(body)) return { ok: false, error: "invalid_body" };

  const side = body.side;
  if (side !== "groom" && side !== "bride") return { ok: false, error: "invalid_side" };

  const name = cleanName(body.name);
  if (!name) return { ok: false, error: "invalid_name" };

  if (typeof body.attending !== "boolean") return { ok: false, error: "invalid_attending" };
  const attending = body.attending;

  let meal: Meal | null = null;
  let companions = 0;
  if (attending) {
    if (body.meal !== "yes" && body.meal !== "no" && body.meal !== "undecided") {
      return { ok: false, error: "invalid_meal" };
    }
    meal = body.meal;
    const c = body.companions ?? 0;
    if (typeof c !== "number" || !Number.isInteger(c) || c < 0 || c > LIMITS.companionsMax) {
      return { ok: false, error: "invalid_companions" };
    }
    companions = c;
  }

  let phone_tail: string | null = null;
  if (body.phone_tail !== undefined && body.phone_tail !== null && body.phone_tail !== "") {
    if (typeof body.phone_tail !== "string" || !/^\d{4}$/.test(body.phone_tail)) {
      return { ok: false, error: "invalid_phone_tail" };
    }
    phone_tail = body.phone_tail;
  }

  return { ok: true, value: { side, name, attending, meal, companions, phone_tail } };
}

/** 공개 가능한 방명록 항목 (password_hash 제외) */
export type GuestbookEntry = { id: string; name: string; message: string; created_at: string };

export type GuestbookInput = { name: string; message: string; password: string };

export function parseGuestbook(body: unknown): Result<GuestbookInput> {
  if (!isObject(body)) return { ok: false, error: "invalid_body" };

  const name = cleanName(body.name);
  if (!name) return { ok: false, error: "invalid_name" };

  if (typeof body.message !== "string") return { ok: false, error: "invalid_message" };
  const message = body.message.trim();
  if (message.length < 1 || [...message].length > LIMITS.messageMax) {
    return { ok: false, error: "invalid_message" };
  }

  const password = body.password;
  if (
    typeof password !== "string" ||
    password.length < LIMITS.passwordMin ||
    password.length > LIMITS.passwordMax
  ) {
    return { ok: false, error: "invalid_password" };
  }

  return { ok: true, value: { name, message, password } };
}

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function parseGuestbookDelete(body: unknown): Result<{ id: string; password: string }> {
  if (!isObject(body)) return { ok: false, error: "invalid_body" };
  if (typeof body.id !== "string" || !UUID_RE.test(body.id)) return { ok: false, error: "invalid_id" };
  if (typeof body.password !== "string" || body.password.length < 1 || body.password.length > LIMITS.passwordMax) {
    return { ok: false, error: "invalid_password" };
  }
  return { ok: true, value: { id: body.id, password: body.password } };
}
