import fs from "node:fs/promises";
import { expect, test, type ConsoleMessage, type Page } from "@playwright/test";
import { copy, wedding } from "../src/data/wedding";
import { THEMES } from "../src/lib/themes";

const SHOTS = "tests/screenshots";

/** 콘솔 에러와 하이드레이션 경고를 수집한다. */
function collectConsoleProblems(page: Page): string[] {
  const problems: string[] = [];
  page.on("console", (msg: ConsoleMessage) => {
    const text = msg.text();
    if (msg.type() === "error" || /hydrat/i.test(text)) {
      problems.push(`[${msg.type()}] ${text}`);
    }
  });
  page.on("pageerror", (err) => problems.push(`[pageerror] ${err.message}`));
  return problems;
}

const readClipboard = (page: Page) => page.evaluate(() => navigator.clipboard.readText());
const toast = (page: Page) => page.locator("[data-toast]");

test.describe("모바일 390x844", () => {
  test.skip(({ isMobile }) => !isMobile, "mobile 프로젝트 전용");

  test("가로 스크롤 없음 + 콘솔 에러·하이드레이션 경고 0건", async ({ page }) => {
    const problems = collectConsoleProblems(page);
    await page.goto("/");
    await page.waitForLoadState("networkidle");
    // 카운트다운이 몇 번 갱신될 때까지 대기
    await page.waitForTimeout(1500);

    // 아코디언을 모두 열어도 가로 스크롤이 생기지 않아야 한다
    const toggles = page.locator("button[aria-expanded]");
    for (let i = 0; i < (await toggles.count()); i++) await toggles.nth(i).click();
    await page.waitForTimeout(400);

    const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
    expect(scrollWidth).toBeLessThanOrEqual(390);
    expect(problems).toEqual([]);
  });

  test("섹션별 스크린샷", async ({ page }) => {
    // 모션 줄이기 상태로 찍어 페이드인 대기 없이 전부 보이게 한다(이 규칙 자체도 검증됨)
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    await page.waitForLoadState("networkidle");

    await page.screenshot({ path: `${SHOTS}/mobile-first-screen.png` });

    // 아코디언을 열어서 내용까지 확인
    const toggles = page.locator("button[aria-expanded]");
    for (let i = 0; i < (await toggles.count()); i++) await toggles.nth(i).click();

    const sections = page.locator("[data-section]");
    const count = await sections.count();
    expect(count).toBeGreaterThan(0);
    for (let i = 0; i < count; i++) {
      const section = sections.nth(i);
      const id = await section.getAttribute("data-section");
      await section.scrollIntoViewIfNeeded();
      await section.screenshot({ path: `${SHOTS}/section-${id}.png` });
    }
    await page.screenshot({ path: `${SHOTS}/mobile-full.png`, fullPage: true });
  });

  test("Cover: 첫 화면(844px) 안에 핵심 정보", async ({ page }) => {
    await page.goto("/");
    const infos = page.locator("[data-cover-info]");
    await expect(infos).toHaveCount(4);
    for (let i = 0; i < 4; i++) {
      const box = await infos.nth(i).boundingBox();
      expect(box!.y + box!.height).toBeLessThanOrEqual(844);
    }
    await expect(page.locator("#cover h1")).toHaveText(copy.cover.title);
    // priority 이미지
    // priority → lazy가 아니고, <head>에 이미지 preload가 들어간다
    await expect(page.locator("#cover img")).not.toHaveAttribute("loading", "lazy");
    await expect(page.locator('link[rel="preload"][as="image"][imagesrcset*="cover.jpg"]')).toHaveCount(1);
  });

  test("Greeting: 혼주 표기 열 정렬 + 故 표기", async ({ page }) => {
    await page.goto("/");
    const grid = page.locator("#greeting .grid");
    const cells = grid.locator(":scope > span");
    await expect(cells).toHaveCount(6);
    // 같은 열의 왼쪽 x 좌표가 일치해야 한다 (2열·3열)
    for (const col of [1, 2]) {
      const a = await cells.nth(col).boundingBox();
      const b = await cells.nth(col + 3).boundingBox();
      expect(Math.abs(a!.x - b!.x)).toBeLessThanOrEqual(0.5);
    }
    const hasDeceased = [wedding.groom, wedding.bride].some(
      (p) => ("fatherDeceased" in p && p.fatherDeceased) || ("motherDeceased" in p && p.motherDeceased),
    );
    if (hasDeceased) await expect(grid).toContainText(copy.greeting.deceased);
    else await expect(grid).not.toContainText(copy.greeting.deceased);
  });

  test("Calendar: 예식일 강조 + D-Day 문구", async ({ page }) => {
    await page.clock.install({ time: new Date("2027-09-02T12:00:00+09:00") });
    await page.goto("/");
    const day = page.locator("[data-wedding-day]");
    await expect(day).toHaveText("25");
    await expect(day).toHaveClass(/rounded-full/);
    await expect(page.locator("[data-dday-label]")).toHaveText("D-23");
  });

  for (const [time, label] of [
    ["2027-09-25T09:00:00+09:00", "D-Day"],
    ["2027-09-25T23:59:00+09:00", "D-Day"],
    ["2027-09-28T10:00:00+09:00", "D+3"],
  ] as const) {
    test(`Calendar: ${time} → ${label}`, async ({ page }) => {
      await page.clock.install({ time: new Date(time) });
      await page.goto("/");
      await expect(page.locator("[data-dday-label]")).toHaveText(label);
    });
  }

  test("Calendar: .ics 다운로드", async ({ page }) => {
    await page.goto("/");
    const [download] = await Promise.all([
      page.waitForEvent("download"),
      page.getByRole("button", { name: copy.calendar.saveIcs }).click(),
    ]);
    expect(download.suggestedFilename()).toBe(copy.calendar.icsFileName);
    const ics = await fs.readFile((await download.path())!, "utf8");
    expect(ics).toContain("BEGIN:VEVENT");
    expect(ics).toContain("DTSTART;TZID=Asia/Seoul:20270925T132000");
    expect(ics).toContain("DTEND;TZID=Asia/Seoul:20270925T152000");
    expect(ics).toMatch(/LOCATION:.*/);
    expect(ics).toContain("\r\n");
  });

  test("Gallery: 2열 그리드 + 세로형 2행 차지 + lazy load", async ({ page }) => {
    await page.goto("/");
    const items = page.locator("[data-gallery-item]");
    // initialCount장보다 많으면 처음에는 그만큼만, 나머지는 "더 보기"
    const shown = Math.min(wedding.gallery.length, wedding.galleryOptions.initialCount);
    await expect(items).toHaveCount(shown);
    await expect(page.locator("[data-gallery-more]")).toHaveCount(
      wedding.gallery.length > shown ? 1 : 0,
    );
    await expect(page.locator("#gallery img").first()).toHaveAttribute("loading", "lazy");

    const portraitIdx = wedding.gallery.findIndex((g) => g.height > g.width);
    const squareIdx = wedding.gallery.findIndex((g) => g.height === g.width);
    const p = await items.nth(portraitIdx).boundingBox();
    const s = await items.nth(squareIdx).boundingBox();
    expect(Math.abs(s!.width - s!.height)).toBeLessThanOrEqual(1);
    // 세로형 = 정방형 2개 + 간격(6px)
    expect(Math.abs(p!.height - (s!.height * 2 + 6))).toBeLessThanOrEqual(1.5);
  });

  test("Gallery: 라이트박스 열기·이동·확대·닫기 + 스크롤 잠금/복구", async ({ page }) => {
    await page.goto("/");
    const lb = copy.gallery.lightbox;
    const total = wedding.gallery.length;
    const counter = page.locator(".yarl__counter");

    const first = page.locator("[data-gallery-item]").first();
    await first.scrollIntoViewIfNeeded();
    await first.click();

    // 열림 + 카운터
    await expect(page.locator(".yarl__container")).toBeVisible();
    await expect(counter).toHaveText(`1 / ${total}`);
    // (Playwright의 click()이 탭 직전에 스크롤을 조정하므로 기준 위치는 열린 뒤에 잰다)
    const scrollBefore = await page.evaluate(() => window.scrollY);

    // 열려 있는 동안 body 스크롤 잠금
    expect(await page.evaluate(() => getComputedStyle(document.body).overflow)).toBe("hidden");

    // 다음/이전 버튼
    await page.getByRole("button", { name: lb.Next }).click();
    await expect(counter).toHaveText(`2 / ${total}`);
    await page.getByRole("button", { name: lb.Previous }).click();
    await expect(counter).toHaveText(`1 / ${total}`);

    // 터치 스와이프(왼쪽으로) → 다음 사진
    const box = (await page.locator(".yarl__container").boundingBox())!;
    const y = box.y + box.height / 2;
    await page.locator(".yarl__container").dispatchEvent("pointerdown", {
      pointerId: 1, pointerType: "touch", isPrimary: true, clientX: 320, clientY: y, button: 0, buttons: 1,
    });
    for (const x of [280, 220, 160, 100]) {
      await page.locator(".yarl__container").dispatchEvent("pointermove", {
        pointerId: 1, pointerType: "touch", isPrimary: true, clientX: x, clientY: y, buttons: 1,
      });
    }
    await page.locator(".yarl__container").dispatchEvent("pointerup", {
      pointerId: 1, pointerType: "touch", isPrimary: true, clientX: 100, clientY: y, button: 0,
    });
    await expect(counter).toHaveText(`2 / ${total}`);

    // 더블탭(더블클릭) 확대 → 이미지 래퍼에 scale > 1
    const current = page.locator(".yarl__slide_current");
    await current.locator("img").dblclick();
    await expect
      .poll(async () =>
        current.evaluate((el) => {
          const t = el.querySelector<HTMLElement>(".yarl__slide_wrapper, .yarl__slide_image")?.style.transform ?? "";
          const m = /scale\(([\d.]+)\)/.exec(t);
          return m ? Number(m[1]) : 1;
        }),
      )
      .toBeGreaterThan(1);

    await page.screenshot({ path: `${SHOTS}/gallery-lightbox.png` });

    // 닫기 버튼
    await page.getByRole("button", { name: lb.Close }).click();
    await expect(page.locator(".yarl__container")).toHaveCount(0);

    // 스크롤 잠금 해제 + 위치 복구
    expect(await page.evaluate(() => getComputedStyle(document.body).overflow)).not.toBe("hidden");
    expect(Math.abs((await page.evaluate(() => window.scrollY)) - scrollBefore)).toBeLessThanOrEqual(1);
    await page.evaluate(() => window.scrollBy(0, 200));
    expect(await page.evaluate(() => window.scrollY)).toBeGreaterThan(scrollBefore);
  });

  test("Location: 주소 복사 → 토스트 + 클립보드", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: copy.location.copyAddress }).click();
    await expect(toast(page)).toHaveText(copy.toast.address);
    expect(await readClipboard(page)).toBe(wedding.venue.address);
    // 2초 후 사라짐
    await expect(toast(page)).toHaveCount(0, { timeout: 3000 });
  });

  test("Location: 지도 링크 + 교통 아코디언", async ({ page }) => {
    await page.goto("/");
    const { maps, transport } = copy.location;
    await expect(page.getByRole("link", { name: maps.naver })).toHaveAttribute("href", /map\.naver\.com/);
    await expect(page.getByRole("link", { name: maps.kakao })).toHaveAttribute(
      "href",
      new RegExp(`map\\.kakao\\.com/link/map/.+,${wedding.venue.lat},${wedding.venue.lng}$`),
    );
    await expect(page.getByRole("link", { name: maps.tmap })).toHaveAttribute("href", /^tmap:\/\/route\?/);

    const btn = page.getByRole("button", { name: transport.subway });
    await expect(btn).toHaveAttribute("aria-expanded", "false");
    await btn.click();
    await expect(btn).toHaveAttribute("aria-expanded", "true");
    await expect(page.getByText(wedding.transport.subway[0])).toBeVisible();
  });

  test("Account: 기본 접힘 → 펼쳐서 복사 → 토스트 + 클립보드", async ({ page }) => {
    await page.goto("/");
    const groomBtn = page.getByRole("button", { name: copy.account.groom });
    const brideBtn = page.getByRole("button", { name: copy.account.bride });
    await expect(groomBtn).toHaveAttribute("aria-expanded", "false");
    await expect(brideBtn).toHaveAttribute("aria-expanded", "false");

    await brideBtn.click();
    const acc = wedding.accounts.bride[0];
    await page
      .getByRole("button", { name: `${acc.label} ${acc.bank} ${acc.number} ${copy.account.copy}` })
      .click();
    await expect(toast(page)).toHaveText(copy.toast.account);
    expect(await readClipboard(page)).toBe(`${acc.bank} ${acc.number}`);
  });

  test("Toast: 연속 클릭해도 하나만 표시", async ({ page }) => {
    await page.goto("/");
    const btn = page.getByRole("button", { name: copy.location.copyAddress });
    await btn.click();
    await btn.click();
    await btn.click();
    await expect(toast(page)).toHaveCount(1);
  });

  test("Share: navigator.share 미지원 → 링크 복사 폴백", async ({ page, baseURL }) => {
    await page.addInitScript(() => {
      Object.defineProperty(navigator, "share", { value: undefined, configurable: true });
    });
    await page.goto("/");
    await page.getByRole("button", { name: copy.share.button }).click();
    await expect(toast(page)).toHaveText(copy.toast.link);
    const expected = process.env.NEXT_PUBLIC_SITE_URL || new URL(baseURL!).origin;
    expect(await readClipboard(page)).toBe(expected);
  });

  test("Share: navigator.share 지원 시 우선 사용", async ({ page }) => {
    await page.addInitScript(() => {
      Object.defineProperty(navigator, "share", {
        configurable: true,
        value: async (data: ShareData) => {
          (window as unknown as { __shared: ShareData }).__shared = data;
        },
      });
    });
    await page.goto("/");
    await page.getByRole("button", { name: copy.share.button }).click();
    const shared = await page.evaluate(() => (window as unknown as { __shared?: ShareData }).__shared);
    expect(shared?.url).toBeTruthy();
    await expect(toast(page)).toHaveCount(0);
  });

  test("OG 메타 태그", async ({ page }) => {
    await page.goto("/");
    const meta = (sel: string) => page.locator(`meta[${sel}]`).first().getAttribute("content");

    expect(await meta('property="og:title"')).toBe(wedding.og.title);
    expect(await meta('property="og:description"')).toBe(wedding.og.description);
    expect(await meta('property="og:url"')).toMatch(/^https?:\/\//);
    expect(await meta('property="og:image"')).toMatch(/^https?:\/\/.+\/images\/og\.jpg$/);
    expect(await meta('property="og:image:width"')).toBe("1200");
    expect(await meta('property="og:image:height"')).toBe("630");
    expect(await meta('name="twitter:card"')).toBe("summary_large_image");
  });
});

test.describe("데스크톱 1440", () => {
  test.skip(({ isMobile }) => isMobile, "desktop 프로젝트 전용");

  test("430px 중앙 프레임 + 바깥 배경 #F2EFE9", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    const frame = page.locator("[data-frame]");
    const box = await frame.boundingBox();
    expect(box).not.toBeNull();
    expect(box!.width).toBe(430);
    expect(Math.abs(box!.x - (1440 - 430) / 2)).toBeLessThanOrEqual(1);

    const outerBg = await page.locator("[data-theme]").evaluate((el) => getComputedStyle(el).backgroundColor);
    expect(outerBg).toBe("rgb(242, 239, 233)");

    const frameBg = await frame.evaluate((el) => getComputedStyle(el).backgroundColor);
    expect(frameBg).toBe("rgb(250, 249, 246)");

    await page.screenshot({ path: `${SHOTS}/desktop-1440.png` });
  });
});

test.describe("디자인 버전 미리보기 (/preview/…)", () => {
  test.skip(({ isMobile }) => !isMobile, "mobile 프로젝트 전용");

  for (const theme of THEMES) {
    test(`${theme}: 표지 핵심 정보·가로 스크롤·콘솔 에러`, async ({ page }) => {
      const problems = collectConsoleProblems(page);
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.goto(`/preview/${theme}`);
      await page.waitForLoadState("networkidle");

      await expect(page.locator("[data-theme]")).toHaveAttribute("data-theme", theme);
      await expect(page.locator(`[data-theme-link][aria-current="page"]`)).toHaveAttribute(
        "data-theme-link",
        theme,
      );

      // 표지 정보 4개가 첫 화면 안, 그리고 아래 전환 막대에 가리지 않는 위치
      const bar = (await page.locator("[data-preview-switcher]").boundingBox())!;
      const infos = page.locator("[data-cover-info]");
      await expect(infos).toHaveCount(4);
      for (let i = 0; i < 4; i++) {
        const box = (await infos.nth(i).boundingBox())!;
        expect(box.y + box.height).toBeLessThanOrEqual(bar.y);
      }
      await expect(page.locator("#cover img")).not.toHaveAttribute("loading", "lazy");

      await page.screenshot({ path: `${SHOTS}/theme-${theme}-first-screen.png` });
      await page.screenshot({ path: `${SHOTS}/theme-${theme}-full.png`, fullPage: true });

      const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
      expect(scrollWidth).toBeLessThanOrEqual(390);
      expect(problems).toEqual([]);
    });
  }

  test("없는 버전은 404", async ({ page }) => {
    const res = await page.goto("/preview/unknown");
    expect(res!.status()).toBe(404);
  });
});

test.describe("갤러리 슬라이드형 (/preview/minimal?gallery=slide)", () => {
  test.skip(({ isMobile }) => !isMobile, "mobile 프로젝트 전용");

  const total = wedding.gallery.length;
  const pad = (n: number) => String(n).padStart(2, "0");

  test("버튼·스와이프·썸네일로 이동 + 탭하면 라이트박스", async ({ page }) => {
    const problems = collectConsoleProblems(page);
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/preview/minimal?gallery=slide");
    const gallery = page.locator("#gallery");
    await expect(gallery).toHaveAttribute("data-gallery-layout", "slide");
    await gallery.scrollIntoViewIfNeeded();

    const counter = page.locator("[data-slide-counter] [aria-hidden]");
    await expect(counter).toHaveText(`${pad(1)} / ${pad(total)}`);
    await expect(page.locator('[data-slide-nav="prev"]')).toBeDisabled();

    // 다음 버튼
    await page.locator('[data-slide-nav="next"]').click();
    await expect(counter).toHaveText(`${pad(2)} / ${pad(total)}`);

    // 스와이프(가로 스크롤)
    const track = page.locator("[data-gallery-slider] ul").first();
    await track.evaluate((el) => el.scrollTo({ left: el.clientWidth * 3 }));
    await expect(counter).toHaveText(`${pad(4)} / ${pad(total)}`);

    // 썸네일
    await page.locator("[data-gallery-thumb]").last().click();
    await expect(counter).toHaveText(`${pad(total)} / ${pad(total)}`);
    await expect(page.locator('[data-slide-nav="next"]')).toBeDisabled();
    await expect(page.locator("[data-gallery-thumb]").last()).toHaveAttribute("aria-current", "true");

    await gallery.screenshot({ path: `${SHOTS}/gallery-slide.png` });

    // 큰 사진을 누르면 그 사진으로 라이트박스가 열린다
    await page.locator("[data-gallery-item]").nth(total - 1).click();
    await expect(page.locator(".yarl__counter")).toHaveText(`${total} / ${total}`);
    await page.getByRole("button", { name: copy.gallery.lightbox.Close }).click();
    await expect(page.locator(".yarl__root")).toHaveCount(0);

    const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
    expect(scrollWidth).toBeLessThanOrEqual(390);
    expect(problems).toEqual([]);
  });
});

test.describe("흩날리는 효과", () => {
  test.skip(({ isMobile }) => !isMobile, "mobile 프로젝트 전용");

  for (const kind of ["petals", "hearts"] as const) {
    test(`${kind}: 마운트 후 표시, 터치를 가로채지 않음, 가로 스크롤 없음`, async ({ page }) => {
      const problems = collectConsoleProblems(page);
      await page.goto(`/preview/minimal?effect=${kind}`);
      const layer = page.locator(`[data-falling-effect="${kind}"]`);
      await expect(layer).toBeAttached();
      await expect(layer.locator("[data-particle]")).toHaveCount(16);
      await expect(layer).toHaveCSS("pointer-events", "none");
      await expect(layer).toHaveAttribute("aria-hidden", "true");
      await page.waitForTimeout(800);
      await page.screenshot({ path: `${SHOTS}/effect-${kind}.png` });

      const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
      expect(scrollWidth).toBeLessThanOrEqual(390);
      expect(problems).toEqual([]);
    });
  }

  test("모션 줄이기면 표시하지 않음 / effect=none이면 없음", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/preview/minimal?effect=petals");
    await page.waitForLoadState("networkidle");
    await expect(page.locator("[data-falling-effect]")).toHaveCount(0);

    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.goto("/preview/minimal?effect=none");
    await page.waitForLoadState("networkidle");
    await expect(page.locator("[data-falling-effect]")).toHaveCount(0);
  });
});

test.describe("배경음악", () => {
  test.skip(({ isMobile }) => !isMobile || !wedding.bgm.src, "mobile 프로젝트 + 음악 설정 시");

  const isPlaying = (page: Page) => page.evaluate(() => !document.querySelector("audio")!.paused);

  test("첫 터치에 재생 → 버튼으로 끄면 다시 자동 재생 안 함 → 다시 켜기", async ({ page }) => {
    const problems = collectConsoleProblems(page);
    await page.goto("/");
    const button = page.locator("[data-bgm-toggle]");
    await expect(button).toBeVisible();
    await expect(page.locator("audio")).toHaveAttribute("src", wedding.bgm.src!);
    await expect(page.locator("audio")).toHaveAttribute("preload", "none");

    // 화면 아무 곳이나 처음 터치하면 재생
    await page.locator("#greeting").click();
    await expect(button).toHaveAttribute("aria-pressed", "true");
    await expect(button).toHaveAttribute("aria-label", copy.bgm.pause);
    expect(await isPlaying(page)).toBe(true);

    // 끄기
    await button.click();
    await expect(button).toHaveAttribute("aria-pressed", "false");
    expect(await isPlaying(page)).toBe(false);

    // 끈 뒤에는 새로고침 후 터치해도 자동으로 켜지지 않는다(같은 탭)
    await page.reload();
    await page.locator("#greeting").click();
    await page.waitForTimeout(300);
    expect(await isPlaying(page)).toBe(false);

    // 버튼으로 다시 켜기
    await page.locator("[data-bgm-toggle]").click();
    await expect(page.locator("[data-bgm-toggle]")).toHaveAttribute("aria-pressed", "true");
    expect(problems).toEqual([]);
  });

  test("음악 버튼이 표지 정보를 가리지 않음", async ({ page }) => {
    await page.goto("/");
    const btn = (await page.locator("[data-bgm-toggle]").boundingBox())!;
    // 블록 전체가 아니라 실제 글자가 차지하는 영역과 비교
    const boxes = await page.locator("[data-cover-info], #cover h1").evaluateAll((els) =>
      els.map((el) => {
        const range = document.createRange();
        range.selectNodeContents(el);
        const r = range.getBoundingClientRect();
        return { x: r.x, y: r.y, width: r.width, height: r.height };
      }),
    );
    expect(boxes.length).toBeGreaterThan(0);
    for (const b of boxes) {
      const overlap = btn.x < b.x + b.width && b.x < btn.x + btn.width && btn.y < b.y + b.height && b.y < btn.y + btn.height;
      expect(overlap).toBe(false);
    }
  });
});
