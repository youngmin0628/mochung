import Link from "next/link";
import type { GalleryLayout } from "@/components/sections/Gallery";
import { copy } from "@/data/wedding";
import { THEMES, type ThemeId } from "@/lib/themes";

const LAYOUTS: GalleryLayout[] = ["grid", "slide"];

/**
 * 미리보기(/preview/…) 전용 전환 막대: 디자인 버전과 갤러리 보기 방식.
 * 실제 청첩장(/)에는 나오지 않는다.
 */
export function PreviewSwitcher({ theme, gallery }: { theme: ThemeId; gallery: GalleryLayout }) {
  const href = (t: ThemeId, g: GalleryLayout) => `/preview/${t}?gallery=${g}`;
  const tab = (active: boolean) =>
    `flex items-center justify-center ${active ? "font-semibold text-accent" : "text-ink-sub"}`;

  return (
    <>
      {/* 막대에 가려지지 않도록 페이지 끝에 여백 */}
      <div aria-hidden className="h-[5.5rem]" />
      <div
        data-preview-switcher
        className="fixed inset-x-0 bottom-0 z-40 mx-auto w-full border-t border-line bg-bg/95 backdrop-blur md:max-w-[430px]"
      >
        <nav aria-label={copy.preview.gallery.label} className="border-b border-line">
          <ul className="grid grid-cols-2 text-[12px]">
            {LAYOUTS.map((g) => (
              <li key={g}>
                <Link
                  href={href(theme, g)}
                  scroll={false}
                  aria-current={g === gallery ? "page" : undefined}
                  className={`h-9 ${tab(g === gallery)}`}
                >
                  {copy.preview.gallery[g]}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <nav aria-label={copy.preview.label}>
          <ul className="grid grid-cols-4 text-[13px]">
            {THEMES.map((t) => (
              <li key={t}>
                <Link
                  href={href(t, gallery)}
                  data-theme-link={t}
                  aria-current={t === theme ? "page" : undefined}
                  className={`h-12 ${tab(t === theme)}`}
                >
                  {copy.preview.themes[t]}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </>
  );
}
