import { defineConfig, devices } from "@playwright/test";

// PORT: 환경변수 없는 서버 — RSVP·방명록 "준비 중" 상태 검증
// PORT_DB: 가짜 Supabase에 연결된 서버 — RSVP·방명록 실제 흐름 검증 (같은 빌드, 환경변수만 다름)
import { FAKE_SUPABASE_PORT, FAKE_SUPABASE_URL, PORT, PORT_DB } from "./tests/ports";

const reuse = !process.env.CI;

export default defineConfig({
  testDir: "./tests",
  fullyParallel: true,
  reporter: "list",
  use: {
    baseURL: `http://localhost:${PORT}`,
  },
  projects: [
    {
      name: "mobile",
      use: {
        ...devices["Desktop Chrome"],
        viewport: { width: 390, height: 844 },
        isMobile: true,
        hasTouch: true,
        deviceScaleFactor: 3,
        permissions: ["clipboard-read", "clipboard-write"],
      },
    },
    {
      name: "desktop",
      use: {
        ...devices["Desktop Chrome"],
        viewport: { width: 1440, height: 900 },
      },
    },
  ],
  // `npm run build` 후 프로덕션 서버로 검증한다.
  webServer: [
    {
      command: "node tests/fake-supabase.mjs",
      url: `${FAKE_SUPABASE_URL}/__rows/rsvp`,
      reuseExistingServer: reuse,
      env: { FAKE_SUPABASE_PORT: String(FAKE_SUPABASE_PORT) },
    },
    {
      command: `npm run start -- -p ${PORT}`,
      url: `http://localhost:${PORT}`,
      reuseExistingServer: reuse,
      timeout: 60_000,
      // 주의: .env.local에 Supabase 값이 있으면 이 서버도 "설정됨"이 된다.
      // 그 경우 "준비 중" 테스트는 자동으로 건너뛴다(mobile.spec.ts 참고).
    },
    {
      command: `npm run start -- -p ${PORT_DB}`,
      url: `http://localhost:${PORT_DB}`,
      reuseExistingServer: reuse,
      timeout: 60_000,
      env: { SUPABASE_URL: FAKE_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY: "test-service-role-key" },
    },
  ],
});
