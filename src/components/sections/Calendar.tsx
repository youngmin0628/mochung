import { copy, wedding } from "@/data/wedding";
import { FadeIn } from "@/components/ui/FadeIn";
import { SectionTitle } from "@/components/ui/SectionTitle";
import { KO_WEEKDAYS, formatKoDateTime, kstParts, monthGrid } from "@/lib/dday";
import { Countdown } from "./Countdown";
import { IcsButton } from "./IcsButton";

/** 예식 월 달력. 날짜는 고정값(wedding.date)에서만 계산하므로 서버에서 렌더해도 안전하다. */
export function Calendar() {
  const { date } = wedding;
  const { year, month, day } = kstParts(date);
  const weeks = monthGrid(year, month);

  return (
    <section id="calendar" data-section="calendar" className="px-8 py-24">
      <FadeIn>
        <SectionTitle en={copy.calendar.en} ko={copy.calendar.ko} />
        <p className="text-center text-[15px] text-ink">{formatKoDateTime(date)}</p>
      </FadeIn>

      <FadeIn className="mt-10 border-y border-line py-6">
        <p className="mb-4 text-center font-serif text-lg lining-nums tracking-normal text-ink">
          {year}. {String(month).padStart(2, "0")}
        </p>
        <table className="w-full table-fixed text-center text-sm">
          <caption className="sr-only">{formatKoDateTime(date)}</caption>
          <thead>
            <tr>
              {KO_WEEKDAYS.map((w, i) => (
                <th
                  key={w}
                  scope="col"
                  className={`pb-3 text-xs font-normal ${i === 0 ? "text-accent" : "text-ink-sub"}`}
                >
                  {w}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {weeks.map((week, wi) => (
              <tr key={wi}>
                {week.map((d, di) => {
                  const isWeddingDay = d === day;
                  return (
                    <td key={di} className="py-1">
                      {d && (
                        <span
                          {...(isWeddingDay ? { "data-wedding-day": true, "aria-current": "date" as const } : {})}
                          className={`mx-auto flex h-9 w-9 items-center justify-center rounded-full tabular-nums ${
                            isWeddingDay
                              ? "bg-accent text-bg"
                              : di === 0
                                ? "text-accent"
                                : "text-ink"
                          }`}
                        >
                          {d}
                        </span>
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </FadeIn>

      <FadeIn className="mt-10">
        <Countdown />
        <div className="mt-6 flex justify-center">
          <IcsButton />
        </div>
      </FadeIn>
    </section>
  );
}
