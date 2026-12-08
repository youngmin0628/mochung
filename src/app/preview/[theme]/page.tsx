import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Invitation } from "@/components/Invitation";
import { PreviewSwitcher } from "@/components/PreviewSwitcher";
import type { GalleryLayout } from "@/components/sections/Gallery";
import { wedding } from "@/data/wedding";
import { isThemeId } from "@/lib/themes";

/**
 * 디자인 버전 비교용 페이지: /preview/minimal, /preview/editorial …
 * ?gallery=slide|grid 로 갤러리 보기 방식도 바꿔 볼 수 있다.
 */

// 검색엔진에 노출하지 않는다 (공유 미리보기 OG는 루트 레이아웃 것을 그대로 쓴다)
export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

type Props = {
  params: Promise<{ theme: string }>;
  searchParams: Promise<{ gallery?: string }>;
};

export default async function PreviewPage({ params, searchParams }: Props) {
  const { theme } = await params;
  const { gallery } = await searchParams;
  if (!isThemeId(theme)) notFound();

  const layout: GalleryLayout =
    gallery === "slide" || gallery === "grid" ? gallery : wedding.galleryOptions.layout;

  return (
    <Invitation
      theme={theme}
      galleryLayout={layout}
      footer={<PreviewSwitcher theme={theme} gallery={layout} />}
    />
  );
}
