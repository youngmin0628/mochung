"use client";

import { useEffect, useState } from "react";
import { copy, wedding } from "@/data/wedding";
import { getCountdown } from "@/lib/dday";

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * 실시간 D-Day. 서버와 클라이언트의 현재 시각이 달라 하이드레이션 불일치가 나지 않도록
 * 마운트 전에는 같은 높이의 빈 자리만 렌더한다.
 */
export function Countdown() {
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    setNow(Date.now());
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  if (now === null) {
    return <div className="h-[148px]" aria-hidden />;
  }

  const { dday, label, remaining } = getCountdown(wedding.date, now);
  const { groom, bride } = wedding;
  const { units } = copy.calendar;

  const message =
    dday > 0
      ? copy.calendar.before(groom.nameKo, bride.nameKo, dday)
      : dday === 0
        ? copy.calendar.today(groom.nameKo, bride.nameKo)
        : copy.calendar.after(groom.nameKo, bride.nameKo, -dday);

  const cells = remaining
    ? [
        { value: remaining.days, unit: units.days },
        { value: remaining.hours, unit: units.hours },
        { value: remaining.minutes, unit: units.minutes },
        { value: remaining.seconds, unit: units.seconds },
      ]
    : null;

  return (
    <div className="flex h-[148px] flex-col items-center justify-center" data-countdown>
      {cells && (
        <div className="grid grid-cols-4 gap-6" aria-hidden>
          {cells.map((c) => (
            <div key={c.unit} className="text-center">
              <p className="font-serif text-[28px] leading-none lining-nums tabular-nums tracking-normal text-ink">
                {c.unit === units.days ? c.value : pad(c.value)}
              </p>
              <p className="mt-2 font-serif text-[11px] uppercase tracking-[0.2em] text-ink-sub">
                {c.unit}
              </p>
            </div>
          ))}
        </div>
      )}
      <p className="mt-6 text-sm text-ink-sub">
        <span data-dday-label className="mr-2 font-serif text-base lining-nums tracking-normal text-accent">
          {label}
        </span>
        {message}
      </p>
    </div>
  );
}
