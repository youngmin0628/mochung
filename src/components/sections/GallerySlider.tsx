"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { copy, wedding } from "@/data/wedding";

const pad = (n: number) => String(n).padStart(2, "0");

/** 모션 줄이기 설정이면 부드러운 스크롤 대신 바로 이동 */
function scrollBehavior(): ScrollBehavior {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
}

/**
 * 슬라이드형 갤러리: 큰 사진을 좌우로 넘기고(CSS scroll-snap, 라이브러리 없음),
 * 아래 썸네일로 원하는 사진에 바로 이동한다. 큰 사진을 누르면 라이트박스가 열린다.
 */
export function GallerySlider({ onOpen }: { onOpen: (i: number) => void }) {
  const { gallery } = wedding;
  const total = gallery.length;
  const trackRef = useRef<HTMLUListElement>(null);
  const thumbsRef = useRef<HTMLUListElement>(null);
  const [current, setCurrent] = useState(0);

  // 스와이프로 넘긴 위치를 현재 번호로 반영
  const onScroll = () => {
    const track = trackRef.current;
    if (!track) return;
    const i = Math.round(track.scrollLeft / track.clientWidth);
    if (i !== current) setCurrent(Math.min(Math.max(i, 0), total - 1));
  };

  const goTo = (i: number) => {
    const track = trackRef.current;
    if (!track) return;
    const next = Math.min(Math.max(i, 0), total - 1);
    track.scrollTo({ left: next * track.clientWidth, behavior: scrollBehavior() });
    setCurrent(next);
  };

  // 현재 썸네일이 목록 안에서 보이도록 썸네일 줄만 가로로 이동 (페이지는 움직이지 않음)
  useEffect(() => {
    const list = thumbsRef.current;
    const item = list?.children[current] as HTMLElement | undefined;
    if (!list || !item) return;
    const left = item.offsetLeft - (list.clientWidth - item.clientWidth) / 2;
    list.scrollTo({ left, behavior: scrollBehavior() });
  }, [current]);

  return (
    <div data-gallery-slider aria-roledescription="carousel" aria-label={copy.gallery.ko}>
      <div className="relative">
        <ul
          ref={trackRef}
          onScroll={onScroll}
          className="no-scrollbar flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain"
        >
          {gallery.map((img, i) => (
            <li
              key={img.src}
              aria-roledescription="slide"
              aria-label={copy.gallery.position(i + 1, total)}
              className="relative aspect-[4/5] w-full shrink-0 snap-center"
            >
              <button
                type="button"
                data-gallery-item
                onClick={() => onOpen(i)}
                aria-label={copy.gallery.open(img.alt)}
                className="relative block h-full w-full overflow-hidden bg-bg-sub"
              >
                <Image
                  src={img.src}
                  alt={img.alt}
                  fill
                  loading="lazy"
                  quality={70}
                  sizes="(min-width: 768px) 382px, calc(100vw - 48px)"
                  className="object-cover"
                />
              </button>
            </li>
          ))}
        </ul>

        <SlideButton dir="prev" disabled={current === 0} onClick={() => goTo(current - 1)} />
        <SlideButton dir="next" disabled={current === total - 1} onClick={() => goTo(current + 1)} />
      </div>

      <p
        data-slide-counter
        aria-live="polite"
        className="mt-4 text-center font-serif text-sm lining-nums tabular-nums tracking-[0.2em] text-ink-sub"
      >
        <span className="sr-only">{copy.gallery.position(current + 1, total)}</span>
        <span aria-hidden>
          <span className="text-ink">{pad(current + 1)}</span> / {pad(total)}
        </span>
      </p>

      <ul
        ref={thumbsRef}
        aria-label={copy.gallery.thumbnails}
        className="no-scrollbar mt-4 flex gap-1.5 overflow-x-auto"
      >
        {gallery.map((img, i) => (
          <li key={img.src} className="shrink-0">
            <button
              type="button"
              data-gallery-thumb
              onClick={() => goTo(i)}
              aria-label={copy.gallery.position(i + 1, total)}
              aria-current={i === current ? "true" : undefined}
              className={`relative block h-14 w-14 overflow-hidden bg-bg-sub transition-opacity duration-200 motion-reduce:transition-none ${
                i === current ? "opacity-100 outline outline-1 -outline-offset-1 outline-ink" : "opacity-45"
              }`}
            >
              <Image src={img.src} alt="" fill loading="lazy" quality={50} sizes="56px" className="object-cover" />
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

function SlideButton({
  dir,
  disabled,
  onClick,
}: {
  dir: "prev" | "next";
  disabled: boolean;
  onClick: () => void;
}) {
  const isPrev = dir === "prev";
  return (
    <button
      type="button"
      data-slide-nav={dir}
      onClick={onClick}
      disabled={disabled}
      aria-label={isPrev ? copy.gallery.prev : copy.gallery.next}
      className={`absolute top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center bg-bg/80 text-ink transition-opacity duration-200 disabled:pointer-events-none disabled:opacity-0 motion-reduce:transition-none ${
        isPrev ? "left-2" : "right-2"
      }`}
    >
      <svg aria-hidden width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.2">
        <path d={isPrev ? "M10 3 5 8l5 5" : "M6 3l5 5-5 5"} />
      </svg>
    </button>
  );
}
