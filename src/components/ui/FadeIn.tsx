"use client";

import { LazyMotion, domAnimation, m } from "framer-motion";

type Props = {
  children: React.ReactNode;
  className?: string;
  delay?: number;
};

/**
 * 스크롤 페이드인: opacity 0→1, y 16→0, 0.6s ease-out, 한 번만.
 * prefers-reduced-motion이면 globals.css의 [data-fade] 규칙이 모션을 끈다.
 * LazyMotion + m 으로 필요한 기능(domAnimation)만 번들에 넣는다.
 */
export function FadeIn({ children, className, delay = 0 }: Props) {
  return (
    <LazyMotion features={domAnimation} strict>
      <m.div
        data-fade
        className={className}
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "0px 0px -10% 0px" }}
        transition={{ duration: 0.6, ease: "easeOut", delay }}
      >
        {children}
      </m.div>
    </LazyMotion>
  );
}
