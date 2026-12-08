import Image from "next/image";
import { copy, wedding } from "@/data/wedding";
import { formatDotDate, formatKoDateTime } from "@/lib/dday";

/** 클래식: 명조 제목과 아치형 사진 프레임 */
export function CoverClassic() {
  const { groom, bride, cover, date, venue } = wedding;

  return (
    <section id="cover" data-section="cover" className="px-8 pb-12 pt-12 text-center">
      <p
        data-cover-info="date-en"
        className="font-serif text-sm lining-nums tracking-[0.3em] text-accent"
      >
        {formatDotDate(date)}
      </p>
      <h1 className="mt-3 font-heading text-[26px] font-bold tracking-[0.08em] text-ink">
        {copy.cover.titleKo}
      </h1>

      <div className="relative mx-auto mt-8 aspect-[3/4] w-[80%] overflow-hidden rounded-t-full bg-bg-sub">
        <Image
          src={cover.src}
          alt={cover.alt}
          fill
          priority
          fetchPriority="high"
          quality={70}
          sizes="(min-width: 768px) 294px, calc((100vw - 64px) * 0.8)"
          className="object-cover"
        />
      </div>

      <p data-cover-info="names-ko" className="mt-8 font-heading text-[22px] text-ink">
        {groom.nameKo}
        <span className="mx-3 text-[15px] text-ink-sub">{copy.cover.and}</span>
        {bride.nameKo}
      </p>
      <p data-cover-info="names-en" className="mt-1 font-serif text-[15px] italic tracking-normal text-ink-sub">
        {groom.nameEn} &amp; {bride.nameEn}
      </p>
      <div className="mx-auto mt-5 h-px w-10 bg-accent" />
      <p data-cover-info="summary" className="mt-5 text-[13px] text-ink">
        {formatKoDateTime(date, false)}
        <br />
        {venue.name} {venue.hall}
      </p>
    </section>
  );
}
