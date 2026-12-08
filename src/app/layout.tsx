import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond } from "next/font/google";
import "pretendard/dist/web/variable/pretendardvariable-dynamic-subset.css";
import "./globals.css";
import { wedding } from "@/data/wedding";
import { ToastProvider } from "@/components/ui/Toast";

const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  style: ["normal", "italic"],
  display: "swap",
});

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
  themeColor: "#FAF9F6",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ko" className={cormorant.variable}>
      {/* 768px 이상: 바깥 배경 bg-sub + 최대 430px 모바일 프레임 중앙 정렬 */}
      <body className="bg-bg md:bg-bg-sub">
        <div data-frame className="mx-auto min-h-dvh w-full bg-bg md:max-w-[430px]">
          <ToastProvider>{children}</ToastProvider>
        </div>
      </body>
    </html>
  );
}
