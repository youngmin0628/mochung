import Link from "next/link";
import { copy } from "@/data/wedding";
import { THEMES, type ThemeId } from "@/lib/themes";

/**
 * 미리보기(/preview/…) 전용 버전 전환 막대. 실제 청첩장(/)에는 나오지 않는다.
 */
export function PreviewSwitcher({ current }: { current: ThemeId }) {
  return (
    <>
      {/* 막대에 가려지지 않도록 페이지 끝에 여백 */}
      <div aria-hidden className="h-16" />
      <nav
        aria-label={copy.preview.label}
        data-preview-switcher
        className="fixed inset-x-0 bottom-0 z-40 mx-auto w-full border-t border-line bg-bg/95 backdrop-blur md:max-w-[430px]"
      >
        <ul className="grid grid-cols-4">
          {THEMES.map((id) => (
            <li key={id}>
              <Link
                href={`/preview/${id}`}
                aria-current={id === current ? "page" : undefined}
                className={`flex h-12 items-center justify-center text-[13px] ${
                  id === current ? "font-semibold text-accent" : "text-ink-sub"
                }`}
              >
                {copy.preview.themes[id]}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </>
  );
}
