"use client";

import { useEffect, useState } from "react";
import type { Wedding } from "@/data/wedding";

type Kind = Exclude<Wedding["effect"], "none">;

type Particle = {
  left: number; // %
  size: number; // px
  duration: number; // s
  delay: number; // s (음수: 처음부터 화면 곳곳에 흩어져 있게)
  swayDuration: number; // s
  opacity: number;
  color: string;
};

const COUNT = 16;

// 벚꽃잎: 연분홍 몇 가지 / 하트: 로즈 톤 몇 가지
const COLORS: Record<Kind, string[]> = {
  petals: ["#F6C9D2", "#F9DCE2", "#F2B8C4", "#FBE7EB"],
  hearts: ["#E8A1AB", "#F0BCC3", "#D98C98", "#F5CDD3"],
};

// 위쪽이 살짝 갈라진 벚꽃잎
const PETAL = "M10 2 L8.6 4.6 C5 2.4 1.5 6.5 2.6 11.5 C3.6 16 7.4 18.6 10 19 C12.6 18.6 16.4 16 17.4 11.5 C18.5 6.5 15 2.4 11.4 4.6 Z";
const HEART = "M10 17.5 C4.5 13.6 1.5 10.4 1.5 6.9 C1.5 4.3 3.5 2.5 5.8 2.5 C7.6 2.5 9.1 3.6 10 5.1 C10.9 3.6 12.4 2.5 14.2 2.5 C16.5 2.5 18.5 4.3 18.5 6.9 C18.5 10.4 15.5 13.6 10 17.5 Z";

function makeParticles(kind: Kind): Particle[] {
  const colors = COLORS[kind];
  return Array.from({ length: COUNT }, (_, i) => {
    const duration = 9 + Math.random() * 7;
    return {
      // 칸을 나눠서 고르게 퍼뜨리고, 칸 안에서만 무작위
      left: (i / COUNT) * 100 + Math.random() * (100 / COUNT),
      size: (kind === "hearts" ? 10 : 11) + Math.random() * 8,
      duration,
      delay: -Math.random() * duration,
      swayDuration: 3 + Math.random() * 3,
      opacity: 0.55 + Math.random() * 0.4,
      color: colors[i % colors.length],
    };
  });
}

/**
 * 화면 위에서 천천히 떨어지는 벚꽃잎/하트. 순수 CSS 애니메이션(transform)만 쓴다.
 * - 무작위 값은 마운트 후에 만든다(서버·클라이언트 HTML이 달라 하이드레이션 경고가 나지 않도록)
 * - 모션 줄이기 설정이면 아무것도 그리지 않는다
 * - 터치를 가로채지 않는다(pointer-events: none)
 */
export function FallingEffect({ kind }: { kind: Kind }) {
  const [particles, setParticles] = useState<Particle[]>([]);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setParticles(media.matches ? [] : makeParticles(kind));
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, [kind]);

  if (particles.length === 0) return null;

  const path = kind === "hearts" ? HEART : PETAL;

  return (
    <div
      aria-hidden
      data-falling-effect={kind}
      className="pointer-events-none fixed inset-0 z-30 mx-auto overflow-hidden md:max-w-[430px]"
    >
      {particles.map((p, i) => (
        <span
          key={i}
          data-particle
          className="fall-y absolute top-0"
          style={{
            left: `${p.left}%`,
            animationDuration: `${p.duration}s`,
            animationDelay: `${p.delay}s`,
          }}
        >
          <svg
            className="fall-sway block"
            width={p.size}
            height={p.size}
            viewBox="0 0 20 20"
            style={{ animationDuration: `${p.swayDuration}s`, opacity: p.opacity }}
          >
            <path d={path} fill={p.color} />
          </svg>
        </span>
      ))}
    </div>
  );
}
