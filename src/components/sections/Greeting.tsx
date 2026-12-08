import { Fragment } from "react";
import { copy, wedding, type Person } from "@/data/wedding";
import { FadeIn } from "@/components/ui/FadeIn";
import { SectionTitle } from "@/components/ui/SectionTitle";

function ParentName({ name, deceased }: { name: string; deceased?: boolean }) {
  return (
    <span className="whitespace-nowrap">
      {deceased && (
        <>
          <span className="mr-0.5 text-ink-sub" aria-hidden>
            {copy.greeting.deceased}
          </span>
          <span className="sr-only">{copy.greeting.deceasedSr} </span>
        </>
      )}
      {name}
    </span>
  );
}

function Parents({ person }: { person: Person }) {
  const parents = [
    person.father && { name: person.father, deceased: person.fatherDeceased },
    person.mother && { name: person.mother, deceased: person.motherDeceased },
  ].filter((p): p is { name: string; deceased: boolean | undefined } => Boolean(p));

  return (
    <>
      {parents.map((p, i) => (
        <Fragment key={p.name}>
          {i > 0 && <span className="mx-1 text-ink-sub">·</span>}
          <ParentName name={p.name} deceased={p.deceased} />
        </Fragment>
      ))}
    </>
  );
}

export function Greeting() {
  const { groom, bride, greeting } = wedding;
  const rows = [groom, bride];

  return (
    <section id="greeting" data-section="greeting" className="px-8 py-24">
      <FadeIn>
        <SectionTitle en={copy.greeting.en} ko={copy.greeting.ko} />
        <div className="space-y-6 text-center text-[15px] text-ink">
          {greeting.map((paragraph, i) => (
            <p key={i} className="whitespace-pre-line">
              {paragraph}
            </p>
          ))}
        </div>
      </FadeIn>

      <FadeIn className="mt-14 border-t border-line pt-10">
        {/* 3열 그리드로 두 줄(신랑/신부)의 열을 세로 정렬 */}
        <div className="mx-auto grid w-fit grid-cols-[auto_auto_auto] items-baseline gap-x-2 gap-y-3 text-[15px]">
          {rows.map((person) => (
            <Fragment key={person.nameKo}>
              <span className="text-right text-ink">
                <Parents person={person} />
              </span>
              <span className="whitespace-nowrap text-ink-sub">
                {copy.greeting.of} {person.relation}
              </span>
              <span className="whitespace-nowrap font-medium text-ink">{person.nameKo}</span>
            </Fragment>
          ))}
        </div>
      </FadeIn>
    </section>
  );
}
