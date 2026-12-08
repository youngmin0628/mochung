import { copy, wedding, type Wedding } from "@/data/wedding";
import { Accordion } from "@/components/ui/Accordion";
import { CopyButton } from "@/components/ui/CopyButton";
import { FadeIn } from "@/components/ui/FadeIn";
import { SectionTitle } from "@/components/ui/SectionTitle";
import { getMapLinks } from "@/lib/mapLinks";

export function Location() {
  const { transport } = wedding;
  const venue: Wedding["venue"] = wedding.venue; // tel은 선택 항목
  const links = getMapLinks(venue);
  const t = copy.location;

  const mapButtons = [
    { key: "naver", label: t.maps.naver, href: links.naver, external: true },
    { key: "kakao", label: t.maps.kakao, href: links.kakao, external: true },
    // 티맵은 앱 스킴(tmap://) — 앱 미설치 시 동작하지 않음 (lib/mapLinks.ts 참고)
    { key: "tmap", label: t.maps.tmap, href: links.tmap, external: false },
  ];

  const transportGroups = [
    { key: "subway", title: t.transport.subway, items: transport.subway },
    { key: "bus", title: t.transport.bus, items: transport.bus },
    { key: "parking", title: t.transport.parking, items: transport.parking },
  ];

  return (
    <section id="location" data-section="location" className="px-8 py-24">
      <FadeIn>
        <SectionTitle en={t.en} ko={t.ko} />
        <div className="text-center">
          <p className="text-[17px] font-medium text-ink">{venue.name}</p>
          <p className="mt-0.5 text-sm text-ink-sub">{venue.hall}</p>
          <p data-address className="mt-4 text-[15px] text-ink">
            {venue.address}
          </p>
          {venue.tel && (
            <a
              href={`tel:${venue.tel.replace(/[^\d+]/g, "")}`}
              aria-label={`${t.call} ${venue.tel}`}
              className="mt-1 inline-block text-sm text-ink-sub underline decoration-line underline-offset-4"
            >
              {venue.tel}
            </a>
          )}
          <div className="mt-6">
            <CopyButton
              text={venue.address}
              toastMessage={copy.toast.address}
              className="btn-line h-10 px-5"
            >
              {t.copyAddress}
            </CopyButton>
          </div>
        </div>
      </FadeIn>

      <FadeIn className="mt-10">
        <div className="grid grid-cols-3 border border-line">
          {mapButtons.map((m, i) => (
            <a
              key={m.key}
              href={m.href}
              {...(m.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
              className={`flex h-12 items-center justify-center bg-bg text-[13px] text-ink active:bg-bg-sub ${
                i > 0 ? "border-l border-line" : ""
              }`}
            >
              {m.label}
            </a>
          ))}
        </div>
      </FadeIn>

      <FadeIn className="mt-10 border-t border-line">
        {transportGroups.map((g) => (
          <Accordion key={g.key} title={g.title}>
            <ul className="space-y-1.5 text-sm text-ink-sub">
              {g.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </Accordion>
        ))}
      </FadeIn>
    </section>
  );
}
