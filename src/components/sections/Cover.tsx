import type { ThemeId } from "@/lib/themes";
import { CoverClassic } from "./covers/CoverClassic";
import { CoverEditorial } from "./covers/CoverEditorial";
import { CoverMinimal } from "./covers/CoverMinimal";
import { CoverSoft } from "./covers/CoverSoft";

/**
 * 표지는 디자인 버전마다 레이아웃이 다르다.
 * 모든 표지는 data-cover-info 4개(date-en, names-en, names-ko, summary)를 첫 화면(844px) 안에 보여 준다.
 */
export function Cover({ theme }: { theme: ThemeId }) {
  switch (theme) {
    case "editorial":
      return <CoverEditorial />;
    case "classic":
      return <CoverClassic />;
    case "soft":
      return <CoverSoft />;
    default:
      return <CoverMinimal />;
  }
}
