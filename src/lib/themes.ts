/**
 * 디자인 버전(테마) 목록. 색·글꼴은 globals.css의 [data-theme="…"] 블록에,
 * 표지 레이아웃은 components/sections/covers/에 있다.
 * 실제로 쓸 버전은 src/data/wedding.ts의 `theme`에서 고른다.
 */
export const THEMES = ["minimal", "editorial", "classic", "soft"] as const;

export type ThemeId = (typeof THEMES)[number];

/** 모바일 브라우저 주소창 색 — globals.css의 각 테마 --color-bg와 같아야 한다 */
export const THEME_COLOR: Record<ThemeId, string> = {
  minimal: "#FAF9F6",
  editorial: "#FFFFFF",
  classic: "#F6F2EA",
  soft: "#FBF6F3",
};

export function isThemeId(value: string): value is ThemeId {
  return (THEMES as readonly string[]).includes(value);
}
