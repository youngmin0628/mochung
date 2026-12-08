import { expect, test, type APIRequestContext, type Locator, type Page } from "@playwright/test";
import { copy } from "../src/data/wedding";
import { FAKE_SUPABASE_URL, PORT, PORT_DB } from "./ports";

const SHOTS = "tests/screenshots";
const NO_DB = `http://localhost:${PORT}`;
const DB = `http://localhost:${PORT_DB}`;

type Row = Record<string, unknown>;

const fakeRows = async (request: APIRequestContext, table: string): Promise<Row[]> =>
  (await request.get(`${FAKE_SUPABASE_URL}/__rows/${table}`)).json();
const resetFake = (request: APIRequestContext) => request.post(`${FAKE_SUPABASE_URL}/__reset?table=guestbook`);
const seedGuestbook = (request: APIRequestContext, n: number) =>
  request.post(`${FAKE_SUPABASE_URL}/__seed/guestbook`, {
    data: Array.from({ length: n }, (_, i) => ({
      name: `하객${i + 1}`,
      message: `축하 메시지 ${i + 1}`,
      password_hash: "scrypt$00$00",
    })),
  });

const toast = (page: Page) => page.locator("[data-toast]");
const uniq = (prefix: string) => `${prefix}${Math.random().toString(36).slice(2, 7)}`;
/** 세그먼트 라디오는 input이 시각적으로 숨겨져 있으므로 사용자처럼 라벨을 탭한다 */
const choose = (scope: Page | Locator, label: string) =>
  scope.locator("label").filter({ hasText: new RegExp(`^${label}$`) }).click();

// 공유 상태(가짜 DB)를 건드리므로 mobile 프로젝트에서만 실행
test.skip(({ isMobile }) => !isMobile, "mobile 프로젝트 전용");

/* ───────────────────────── 환경변수 없음 → 준비 중 ───────────────────────── */

test.describe("Supabase 미설정", () => {
  test.beforeEach(async ({ request }) => {
    const { configured } = await (await request.get(`${NO_DB}/api/rsvp`)).json();
    test.skip(configured, ".env.local에 Supabase 값이 있어 미설정 상태를 재현할 수 없음");
  });

  test("RSVP·방명록 '준비 중' 표시 + API 503", async ({ page, request }) => {
    await page.goto(NO_DB);
    await expect(page.locator("#rsvp [data-preparing]")).toHaveText(copy.preparing);
    await expect(page.locator("#guestbook [data-preparing]")).toHaveText(copy.preparing);
    await expect(page.locator("[data-rsvp-form], [data-guestbook-form]")).toHaveCount(0);

    const rsvp = await request.post(`${NO_DB}/api/rsvp`, {
      data: { side: "groom", name: "테스트", attending: false },
    });
    expect(rsvp.status()).toBe(503);
    const gb = await (await request.get(`${NO_DB}/api/guestbook`)).json();
    expect(gb).toEqual({ configured: false, entries: [], hasMore: false });
  });
});

/* ───────────────────────── API: RSVP ───────────────────────── */

test.describe("API /api/rsvp", () => {
  test("검증 실패 → 400", async ({ request }) => {
    const bad = [
      { side: "friend", name: "a", attending: false },
      { side: "groom", name: "   ", attending: false },
      { side: "groom", name: "a".repeat(21), attending: false },
      { side: "groom", name: "a", attending: "yes" },
      { side: "groom", name: "a", attending: true }, // meal 누락
      { side: "groom", name: "a", attending: true, meal: "yes", companions: 11 },
      { side: "groom", name: "a", attending: true, meal: "yes", companions: 1.5 },
      { side: "groom", name: "a", attending: false, phone_tail: "12a4" },
    ];
    for (const data of bad) {
      const res = await request.post(`${DB}/api/rsvp`, { data });
      expect(res.status(), JSON.stringify(data)).toBe(400);
    }
    const notJson = await request.post(`${DB}/api/rsvp`, {
      headers: { "Content-Type": "application/json" },
      data: "{not json",
    });
    expect(notJson.status()).toBe(400);
  });

  test("참석 저장 → 201, 값 그대로 저장", async ({ request }) => {
    const name = uniq("참석");
    const res = await request.post(`${DB}/api/rsvp`, {
      data: { side: "bride", name: `  ${name} `, attending: true, meal: "undecided", companions: 3, phone_tail: "5678" },
    });
    expect(res.status()).toBe(201);
    const row = (await fakeRows(request, "rsvp")).find((r) => r.name === name);
    expect(row).toMatchObject({ side: "bride", attending: true, meal: "undecided", companions: 3, phone_tail: "5678" });
  });

  test("불참이면 식사·동행 값은 무시", async ({ request }) => {
    const name = uniq("불참");
    const res = await request.post(`${DB}/api/rsvp`, {
      data: { side: "groom", name, attending: false, meal: "yes", companions: 5 },
    });
    expect(res.status()).toBe(201);
    const row = (await fakeRows(request, "rsvp")).find((r) => r.name === name);
    expect(row).toMatchObject({ attending: false, meal: null, companions: 0, phone_tail: null });
  });
});

/* ──────────────── 방명록 (API + UI, 같은 DB 상태를 쓰므로 직렬) ──────────────── */

test.describe("방명록", () => {
  test.describe.configure({ mode: "serial" });
  test.beforeEach(async ({ request }) => {
    await resetFake(request);
  });

  test("API 검증 실패 → 400", async ({ request }) => {
    const bad = [
      { name: "", message: "hi", password: "1234" },
      { name: "a", message: "   ", password: "1234" },
      { name: "a", message: "가".repeat(201), password: "1234" },
      { name: "a", message: "hi", password: "123" },
      { name: "a", message: "hi" },
    ];
    for (const data of bad) {
      const res = await request.post(`${DB}/api/guestbook`, { data });
      expect(res.status(), JSON.stringify(data)).toBe(400);
    }
    // 이모지 200개는 200자로 계산되어 통과해야 한다
    const emoji = await request.post(`${DB}/api/guestbook`, {
      data: { name: "a", message: "🎉".repeat(200), password: "1234" },
    });
    expect(emoji.status()).toBe(201);
  });

  test("API 작성 → 응답에 해시 없음, 저장값은 scrypt 해시", async ({ request }) => {
    const res = await request.post(`${DB}/api/guestbook`, {
      data: { name: "민지", message: "축하해요", password: "secret-1234" },
    });
    expect(res.status()).toBe(201);
    const { entry } = await res.json();
    expect(Object.keys(entry).sort()).toEqual(["created_at", "id", "message", "name"]);

    const [row] = await fakeRows(request, "guestbook");
    expect(String(row.password_hash)).toMatch(/^scrypt\$[0-9a-f]{32}\$[0-9a-f]{64}$/);
    expect(String(row.password_hash)).not.toContain("secret-1234");

    const list = await (await request.get(`${DB}/api/guestbook`)).json();
    expect(JSON.stringify(list)).not.toContain("password_hash");
  });

  test("API 목록: 최신순 10개 + 커서 페이지", async ({ request }) => {
    await seedGuestbook(request, 23);
    const p1 = await (await request.get(`${DB}/api/guestbook`)).json();
    expect(p1.entries).toHaveLength(10);
    expect(p1.hasMore).toBe(true);
    expect(p1.entries[0].name).toBe("하객23");

    const p2 = await (
      await request.get(`${DB}/api/guestbook?before=${encodeURIComponent(p1.entries[9].created_at)}`)
    ).json();
    expect(p2.entries[0].name).toBe("하객13");
    expect(p2.hasMore).toBe(true);

    const p3 = await (
      await request.get(`${DB}/api/guestbook?before=${encodeURIComponent(p2.entries[9].created_at)}`)
    ).json();
    expect(p3.entries.map((e: Row) => e.name)).toEqual(["하객3", "하객2", "하객1"]);
    expect(p3.hasMore).toBe(false);

    expect((await request.get(`${DB}/api/guestbook?before=nope`)).status()).toBe(400);
  });

  test("API 삭제: 틀린 비밀번호 403 / 맞으면 삭제 / 없는 id 404", async ({ request }) => {
    const { entry } = await (
      await request.post(`${DB}/api/guestbook`, { data: { name: "a", message: "b", password: "right-pw" } })
    ).json();

    const wrong = await request.delete(`${DB}/api/guestbook`, { data: { id: entry.id, password: "wrong-pw" } });
    expect(wrong.status()).toBe(403);
    expect(await fakeRows(request, "guestbook")).toHaveLength(1);

    const ok = await request.delete(`${DB}/api/guestbook`, { data: { id: entry.id, password: "right-pw" } });
    expect(ok.status()).toBe(200);
    expect(await fakeRows(request, "guestbook")).toHaveLength(0);

    const missing = await request.delete(`${DB}/api/guestbook`, {
      data: { id: "00000000-0000-4000-8000-000000000000", password: "x" },
    });
    expect(missing.status()).toBe(404);
    const badId = await request.delete(`${DB}/api/guestbook`, { data: { id: "1 or 1=1", password: "x" } });
    expect(badId.status()).toBe(400);
  });

  test("UI: 작성 → 목록 맨 위 + 글자수 + XSS는 텍스트로", async ({ page, request }) => {
    const dialogs: string[] = [];
    page.on("dialog", (d) => {
      dialogs.push(d.message());
      void d.dismiss();
    });
    await page.goto(DB);
    const list = page.locator("[data-guestbook-list]");
    await expect(list).toContainText(copy.guestbook.empty);

    const xss = `<img src=x onerror="alert('xss')"><script>alert(1)</script>`;
    await page.locator("#gb-name").fill("하객");
    await page.locator("#gb-password").fill("1234");
    await page.locator("#gb-message").fill(xss);
    await expect(page.locator("[data-char-count]")).toHaveText(`${[...xss].length}/200`);
    await page.getByRole("button", { name: copy.guestbook.submit }).click();

    await expect(toast(page)).toHaveText(copy.toast.guestbookPosted);
    const first = page.locator("[data-guestbook-entry]").first();
    await expect(first.locator("[data-guestbook-message]")).toHaveText(xss);
    await expect(list.locator("img, script")).toHaveCount(0);
    expect(dialogs).toEqual([]);
    // 폼 초기화
    await expect(page.locator("#gb-message")).toHaveValue("");
    expect(await fakeRows(request, "guestbook")).toHaveLength(1);

    // 200자 초과 입력은 잘린다
    await page.locator("#gb-message").fill("가".repeat(250));
    await expect(page.locator("[data-char-count]")).toHaveText("200/200");
  });

  test("UI: 더 보기", async ({ page, request }) => {
    await seedGuestbook(request, 12);
    await page.goto(DB);
    const entries = page.locator("[data-guestbook-entry]");
    await expect(entries).toHaveCount(10);
    await page.getByRole("button", { name: copy.guestbook.more }).click();
    await expect(entries).toHaveCount(12);
    await expect(page.getByRole("button", { name: copy.guestbook.more })).toHaveCount(0);
  });

  test("UI: 삭제 — 비밀번호 확인", async ({ page, request }) => {
    await request.post(`${DB}/api/guestbook`, { data: { name: "지울글", message: "안녕", password: "pass1234" } });
    await page.goto(DB);
    const entry = page.locator("[data-guestbook-entry]").filter({ hasText: "지울글" });
    await expect(entry).toHaveCount(1);

    await entry.getByRole("button", { name: `지울글 ${copy.guestbook.delete}` }).click();
    await entry.getByPlaceholder(copy.guestbook.deletePassword).fill("틀린비번");
    await entry.getByRole("button", { name: copy.guestbook.deleteConfirm }).click();
    await expect(toast(page)).toHaveText(copy.toast.wrongPassword);
    await expect(entry).toHaveCount(1);

    await entry.getByPlaceholder(copy.guestbook.deletePassword).fill("pass1234");
    await entry.getByRole("button", { name: copy.guestbook.deleteConfirm }).click();
    await expect(toast(page)).toHaveText(copy.toast.guestbookDeleted);
    await expect(entry).toHaveCount(0);
    expect(await fakeRows(request, "guestbook")).toHaveLength(0);
  });

  test("UI 스크린샷 (방명록·RSVP)", async ({ page, request }) => {
    await seedGuestbook(request, 3);
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(DB);
    await choose(page, copy.rsvp.attending.yes);
    for (const id of ["rsvp", "guestbook"]) {
      const section = page.locator(`#${id}`);
      await section.scrollIntoViewIfNeeded();
      await expect(section.locator("form")).toBeVisible();
      await section.screenshot({ path: `${SHOTS}/section-${id}-ready.png` });
    }
    const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
    expect(scrollWidth).toBeLessThanOrEqual(390);
  });
});

/* ───────────────────────── UI: RSVP ───────────────────────── */

test.describe("RSVP 폼", () => {
  test("참석일 때만 식사·동행 노출 → 제출 → 토스트 + 저장 + 초기화", async ({ page, request }) => {
    await page.goto(DB);
    const t = copy.rsvp;
    const form = page.locator("[data-rsvp-form]");
    await expect(form).toBeVisible();

    await expect(form.getByText(t.meal.label)).toHaveCount(0);
    await choose(form, t.attending.no);
    await expect(form.getByText(t.meal.label)).toHaveCount(0);
    await choose(form, t.attending.yes);
    await expect(form.getByText(t.meal.label)).toBeVisible();

    const name = uniq("하객");
    await choose(form, t.side.bride);
    await form.locator("#rsvp-name").fill(name);
    await choose(form, t.meal.yes);
    await form.locator("#rsvp-companions").selectOption("2");
    await form.locator("#rsvp-phone").fill("12ab34");
    await expect(form.locator("#rsvp-phone")).toHaveValue("1234");

    await form.getByRole("button", { name: t.submit }).click();
    await expect(toast(page)).toHaveText(copy.toast.rsvpSent);

    const row = (await fakeRows(request, "rsvp")).find((r) => r.name === name);
    expect(row).toMatchObject({ side: "bride", attending: true, meal: "yes", companions: 2, phone_tail: "1234" });
    await expect(form.locator("#rsvp-name")).toHaveValue("");
  });

  test("중복 제출 방지: 전송 중 버튼 disabled, 한 번만 저장", async ({ page, request }) => {
    await page.route("**/api/rsvp", async (route) => {
      if (route.request().method() === "POST") await new Promise((r) => setTimeout(r, 600));
      await route.continue();
    });
    await page.goto(DB);
    const t = copy.rsvp;
    const form = page.locator("[data-rsvp-form]");
    const name = uniq("중복");
    await choose(form, t.side.groom);
    await form.locator("#rsvp-name").fill(name);
    await choose(form, t.attending.no);

    const submit = form.locator("button[type=submit]");
    await submit.click();
    await expect(submit).toBeDisabled();
    await expect(submit).toHaveText(t.submitting);
    await submit.click({ force: true }).catch(() => {});
    await expect(toast(page)).toHaveText(copy.toast.rsvpSent);
    await expect(submit).toBeEnabled();

    const rows = (await fakeRows(request, "rsvp")).filter((r) => r.name === name);
    expect(rows).toHaveLength(1);
  });

  test("필수값 누락 시 전송하지 않음", async ({ page }) => {
    let posted = 0;
    page.on("request", (r) => {
      if (r.url().endsWith("/api/rsvp") && r.method() === "POST") posted++;
    });
    await page.goto(DB);
    const form = page.locator("[data-rsvp-form]");
    await form.locator("#rsvp-name").fill("이름만");
    await form.locator("button[type=submit]").click();
    await page.waitForTimeout(300);
    expect(posted).toBe(0);
  });

  test("서버 실패 → 실패 토스트", async ({ page }) => {
    await page.route("**/api/rsvp", (route) =>
      route.request().method() === "POST"
        ? route.fulfill({ status: 500, body: '{"error":"db_error"}' })
        : route.continue(),
    );
    await page.goto(DB);
    const t = copy.rsvp;
    const form = page.locator("[data-rsvp-form]");
    await choose(form, t.side.groom);
    await form.locator("#rsvp-name").fill("실패");
    await choose(form, t.attending.no);
    await form.locator("button[type=submit]").click();
    await expect(toast(page)).toHaveText(copy.toast.rsvpFailed);
  });
});
