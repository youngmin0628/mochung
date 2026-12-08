import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Invitation } from "@/components/Invitation";
import { PreviewSwitcher } from "@/components/PreviewSwitcher";
import { THEMES, isThemeId } from "@/lib/themes";

/** 디자인 버전 비교용 페이지: /preview/minimal, /preview/editorial … */
export function generateStaticParams() {
  return THEMES.map((theme) => ({ theme }));
}

export const dynamicParams = false;

// 검색엔진에 노출하지 않는다 (공유 미리보기 OG는 루트 레이아웃 것을 그대로 쓴다)
export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default async function PreviewPage({ params }: { params: Promise<{ theme: string }> }) {
  const { theme } = await params;
  if (!isThemeId(theme)) notFound();

  return <Invitation theme={theme} footer={<PreviewSwitcher current={theme} />} />;
}
