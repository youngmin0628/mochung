import Image from "next/image";
import { copy, wedding } from "@/data/wedding";
import { formatDotDate, formatKoDateTime } from "@/lib/dday";

/** 매거진 표지형 첫 화면: 844px 안에 이름·일시·장소가 모두 보이도록 구성 */
export function CoverMinimal() {
  const { groom, bride, cover, date, venue } = wedding;

  return (
    <section id="cover" data-section="cover" className="px-6 pb-12 pt-10">
      <p
        data-cover-info="date-en"
        className="text-center font-serif text-sm lining-nums tracking-[0.3em] text-ink-sub"
      >
        {formatDotDate(date)}
      </p>
      <h1 className="mt-2 text-center font-serif text-[34px] font-light italic leading-tight tracking-normal text-ink">
        {copy.cover.title}
      </h1>

      <div className="relative mt-7 aspect-[4/5] w-full overflow-hidden bg-bg-sub">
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

      <div className="mt-7 text-center">
        <p
          data-cover-info="names-en"
          className="font-serif text-2xl leading-snug tracking-normal text-ink"
        >
          {groom.nameEn} <span className="text-accent">&amp;</span> {bride.nameEn}
        </p>
        <p data-cover-info="names-ko" className="mt-1 text-sm text-ink-sub">
          {groom.nameKo} · {bride.nameKo}
        </p>
        <p data-cover-info="summary" className="mt-4 text-[13px] text-ink">
          {formatKoDateTime(date, false)} · {venue.name}
        </p>
      </div>
    </section>
  );
}
