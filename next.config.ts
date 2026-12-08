import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // AVIF를 먼저, 지원하지 않는 브라우저에는 WebP를 보낸다
    formats: ["image/avif", "image/webp"],
    // 모바일 프레임(최대 430px) 기준으로 필요한 폭만 생성
    deviceSizes: [390, 430, 640, 750, 828, 1080, 1200],
  },
};

export default nextConfig;
