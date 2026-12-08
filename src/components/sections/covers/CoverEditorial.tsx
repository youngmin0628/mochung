import Image from "next/image";
import { copy, wedding } from "@/data/wedding";
import { formatDotDate, formatKoDateTime, kstParts } from "@/lib/dday";

/** 화보형: 사진이 첫 화면을 가득 채우고, 큰 날짜와 이름을 사진 위에 얹는다 */
export function CoverEditorial() {
  const { groom, bride, cover, date, venue } = wedding;
  const { month, day } = kstParts(date);
  const pad = (n: number) => String(n).padStart(2, "0");

  return (
    <section
      id="cover"
      data-section="cover"
      className="relative h-[100svh] max-h-[932px] min-h-[640px] overflow-hidden bg-ink"
    >
      <Image
        src={cover.src}
        alt={cover.alt}
        fill
        priority
        fetchPriority="high"
        quality={70}
        sizes="(min-width: 768px) 430px, 100vw"
        className="object-cover"
      />
      {/* 글씨가 사진 위에서 읽히도록 위·아래를 어둡게 */}
      <div
        aria-hidden
        className="absolute inset-0 bg-gradient-to-b from-black/45 via-black/0 via-40% to-black/75"
      />

      <div className="absolute inset-x-0 top-0 flex items-start justify-between px-6 pt-8 text-white">
        <p className="font-serif text-[13px] uppercase tracking-[0.32em]">{copy.cover.kicker}</p>
        <p data-cover-info="date-en" className="font-serif text-[13px] lining-nums tracking-[0.2em]">
          {formatDotDate(date)}
        </p>
      </div>

      <div className="absolute inset-x-0 bottom-0 px-6 pb-[calc(2.5rem+var(--preview-bar,0px))] text-white">
        <p aria-hidden className="font-serif text-[88px] leading-[0.9] lining-nums tracking-[-0.02em]">
          {pad(month)}
          <span className="font-light">.</span>
          {pad(day)}
        </p>
        <h1 data-cover-info="names-en" className="mt-5 font-serif text-[26px] italic leading-tight tracking-normal">
          {groom.nameEn} &amp; {bride.nameEn}
        </h1>
        <div className="mt-4 h-px w-12 bg-white/70" />
        <p data-cover-info="names-ko" className="mt-4 text-[15px]">
          {groom.nameKo} · {bride.nameKo}
        </p>
        <p data-cover-info="summary" className="mt-1 text-[13px] text-white/85">
          {formatKoDateTime(date, false)} · {venue.name}
        </p>
      </div>
    </section>
  );
}
