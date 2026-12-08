"use client";

import { copy, wedding } from "@/data/wedding";
import { buildIcs, downloadIcs } from "@/lib/ics";

export function IcsButton() {
  const { groom, bride, venue, date, og } = wedding;

  const handleClick = () => {
    const ics = buildIcs({
      title: copy.calendar.icsTitle(groom.nameKo, bride.nameKo),
      location: `${venue.name} ${venue.hall}, ${venue.address}`,
      description: og.description,
      start: date,
      durationMinutes: 120,
      uid: `${date}-${groom.nameEn}-${bride.nameEn}`.replace(/[^\w-]/g, "") + "@wedding",
    });
    downloadIcs(ics, copy.calendar.icsFileName);
  };

  return (
    <button type="button" onClick={handleClick} className="btn-line h-11 px-6">
      {copy.calendar.saveIcs}
    </button>
  );
}
