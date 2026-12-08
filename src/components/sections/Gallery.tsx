"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { useState } from "react";
import { copy, wedding } from "@/data/wedding";
import { FadeIn } from "@/components/ui/FadeIn";
import { SectionTitle } from "@/components/ui/SectionTitle";

const GalleryLightbox = dynamic(() => import("./GalleryLightbox"), { ssr: false });

export function Gallery() {
  const { gallery } = wedding;
  const [index, setIndex] = useState(-1);
  // 한 번 열린 뒤에는 라이트박스를 유지해 닫힘 애니메이션이 끊기지 않게 한다
  const [loaded, setLoaded] = useState(false);

  const openAt = (i: number) => {
    setLoaded(true);
    setIndex(i);
  };

  return (
    <section id="gallery" data-section="gallery" className="px-6 py-24">
      <FadeIn>
        <SectionTitle en={copy.gallery.en} ko={copy.gallery.ko} />
      </FadeIn>

      <FadeIn>
        {/* 2열 그리드. 세로형 사진은 2행을 차지하고, dense로 빈칸을 메운다 */}
        <ul className="grid grid-flow-row-dense grid-cols-2 gap-1.5">
          {gallery.map((img, i) => {
            const portrait = img.height > img.width;
            return (
              <li key={img.src} className={portrait ? "row-span-2" : "aspect-square"}>
                <button
                  type="button"
                  data-gallery-item
                  onClick={() => openAt(i)}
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
      </FadeIn>

      {loaded && (
        <GalleryLightbox index={Math.max(index, 0)} open={index >= 0} onClose={() => setIndex(-1)} />
      )}
    </section>
  );
}
