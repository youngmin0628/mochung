"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { useState } from "react";
import { copy, wedding, type Wedding } from "@/data/wedding";
import { FadeIn } from "@/components/ui/FadeIn";
import { SectionTitle } from "@/components/ui/SectionTitle";
import { GallerySlider } from "./GallerySlider";

const GalleryLightbox = dynamic(() => import("./GalleryLightbox"), { ssr: false });

export type GalleryLayout = Wedding["galleryOptions"]["layout"];

type Props = {
  /** 미리보기 페이지에서 보기 방식을 바꿀 때만 넘긴다. 없으면 wedding.ts 설정을 따른다 */
  layout?: GalleryLayout;
};

export function Gallery({ layout = wedding.galleryOptions.layout }: Props) {
  const [index, setIndex] = useState(-1);
  // 한 번 열린 뒤에는 라이트박스를 유지해 닫힘 애니메이션이 끊기지 않게 한다
  const [loaded, setLoaded] = useState(false);

  const openAt = (i: number) => {
    setLoaded(true);
    setIndex(i);
  };

  return (
    <section id="gallery" data-section="gallery" data-gallery-layout={layout} className="px-6 py-24">
      <FadeIn>
        <SectionTitle en={copy.gallery.en} ko={copy.gallery.ko} />
      </FadeIn>

      <FadeIn>
        {layout === "slide" ? <GallerySlider onOpen={openAt} /> : <GalleryGrid onOpen={openAt} />}
      </FadeIn>

      {loaded && (
        <GalleryLightbox index={Math.max(index, 0)} open={index >= 0} onClose={() => setIndex(-1)} />
      )}
    </section>
  );
}

/** 2열 격자. 세로형 사진은 2행을 차지하고, dense로 빈칸을 메운다 */
function GalleryGrid({ onOpen }: { onOpen: (i: number) => void }) {
  const { gallery, galleryOptions } = wedding;
  const [expanded, setExpanded] = useState(false);
  const hasMore = gallery.length > galleryOptions.initialCount;
  const visible = expanded || !hasMore ? gallery : gallery.slice(0, galleryOptions.initialCount);

  return (
    <>
      <ul id="gallery-grid" className="grid grid-flow-row-dense grid-cols-2 gap-1.5">
        {visible.map((img, i) => {
          const portrait = img.height > img.width;
          return (
            <li key={img.src} className={portrait ? "row-span-2" : "aspect-square"}>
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
                  sizes="(min-width: 768px) 210px, calc(50vw - 27px)"
                  className="object-cover"
                />
              </button>
            </li>
          );
        })}
      </ul>

      {hasMore && (
        <button
          type="button"
          data-gallery-more
          aria-expanded={expanded}
          aria-controls="gallery-grid"
          onClick={() => setExpanded((v) => !v)}
          className="btn-line mt-6 h-11 w-full"
        >
          {expanded
            ? copy.gallery.less
            : copy.gallery.more(gallery.length - galleryOptions.initialCount)}
        </button>
      )}
    </>
  );
}
