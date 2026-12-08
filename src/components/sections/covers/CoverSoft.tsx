import Image from "next/image";
import { copy, wedding } from "@/data/wedding";
import { formatDotDate, formatKoDateTime } from "@/lib/dday";

/** 소프트: 필기체 제목, 둥근 모서리 사진, 부드러운 색 */
export function CoverSoft() {
  const { groom, bride, cover, date, venue } = wedding;

  return (
    <section id="cover" data-section="cover" className="px-6 pb-12 pt-10 text-center">
      <h1 className="font-display text-[40px] leading-tight tracking-normal text-accent">
        {copy.cover.title}
      </h1>

      <div className="relative mt-5 aspect-[4/5] w-full overflow-hidden rounded-[28px] bg-bg-sub">
        <Image
          src={cover.src}
          alt={cover.alt}
          fill
          priority
          fetchPriority="high"
          quality={70}
          sizes="(min-width: 768px) 382px, calc(100vw - 48px)"
          className="object-cover"
        />
      </div>

      <p data-cover-info="names-en" className="mt-6 font-serif text-[22px] leading-snug tracking-normal text-ink">
        {groom.nameEn} <span className="font-display text-[30px] text-accent">&amp;</span> {bride.nameEn}
      </p>
      <p data-cover-info="names-ko" className="mt-1 text-sm text-ink-sub">
        {groom.nameKo} · {bride.nameKo}
      </p>
      <p className="mt-3 text-[13px] text-ink">
        <span data-cover-info="date-en" className="font-serif text-[15px] lining-nums tracking-[0.12em]">
          {formatDotDate(date)}
        </span>
        <span data-cover-info="summary" className="block">
          {formatKoDateTime(date, false)} · {venue.name}
        </span>
      </p>
    </section>
  );
}
