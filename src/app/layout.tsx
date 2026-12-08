import type { Metadata, Viewport } from "next";
import { Bodoni_Moda, Cormorant_Garamond, Gowun_Batang, Pinyon_Script } from "next/font/google";
import "pretendard/dist/web/variable/pretendardvariable-dynamic-subset.css";
import "./globals.css";
import { wedding } from "@/data/wedding";
import { THEME_COLOR } from "@/lib/themes";

const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  style: ["normal", "italic"],
  display: "swap",
});

// 아래 글꼴은 해당 디자인 버전에서만 쓰인다. preload: false → 그 글꼴로 그려지는 글자가
// 있을 때만 브라우저가 받으므로, 다른 버전의 성능에는 영향이 없다.
const bodoni = Bodoni_Moda({
  variable: "--font-bodoni",
  subsets: ["latin"],
  style: ["normal", "italic"],
  display: "swap",
  preload: false,
});
const gowun = Gowun_Batang({
  variable: "--font-gowun",
  weight: ["400", "700"],
  subsets: ["latin"],
  display: "swap",
  preload: false,
});
const pinyon = Pinyon_Script({
  variable: "--font-pinyon",
  weight: "400",
  subsets: ["latin"],
  display: "swap",
  preload: false,
});

const fontVariables = [cormorant, bodoni, gowun, pinyon].map((f) => f.variable).join(" ");

/** OG 이미지·URL은 절대 경로여야 하므로 사이트 URL을 기준으로 삼는다. */
function siteUrl(): string {
  if (process.env.NEXT_PUBLIC_SITE_URL) return process.env.NEXT_PUBLIC_SITE_URL;
  // Vercel 배포 시 자동으로 주어지는 프로덕션 도메인
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  }
  return wedding.og.url;
}

export async function generateMetadata(): Promise<Metadata> {
  const base = siteUrl();
  const { title, description, image } = wedding.og;
  const imageUrl = new URL(image, base).toString();

  return {
    metadataBase: new URL(base),
    title,
    description,
    openGraph: {
      type: "website",
      locale: "ko_KR",
      title,
      description,
      url: base,
      images: [{ url: imageUrl, width: 1200, height: 630, alt: title }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [imageUrl],
    },
  };
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: THEME_COLOR[wedding.theme],
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ko" className={fontVariables}>
      {/* 프레임·배경은 디자인 버전마다 달라서 components/Invitation.tsx가 그린다 */}
      <body>{children}</body>
    </html>
  );
}
