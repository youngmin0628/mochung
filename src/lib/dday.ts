/**
 * 한국 시간(Asia/Seoul, UTC+9, 서머타임 없음) 기준 날짜 유틸.
 * 서버·클라이언트의 로컬 시간대와 무관하게 같은 결과를 내도록 UTC 연산만 사용한다.
 */

const KST_OFFSET_MS = 9 * 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;

export const KO_WEEKDAYS = ["일", "월", "화", "수", "목", "금", "토"] as const;
export const EN_WEEKDAYS = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"] as const;

export type KstParts = {
  year: number;
  month: number; // 1-12
  day: number;
  weekday: number; // 0(일)-6(토)
  hour: number;
  minute: number;
  second: number;
};

export function kstParts(input: string | number | Date): KstParts {
  const d = new Date(new Date(input).getTime() + KST_OFFSET_MS);
  return {
    year: d.getUTCFullYear(),
    month: d.getUTCMonth() + 1,
    day: d.getUTCDate(),
    weekday: d.getUTCDay(),
    hour: d.getUTCHours(),
    minute: d.getUTCMinutes(),
    second: d.getUTCSeconds(),
  };
}

/** 한국 시간 기준 '날짜 번호' (자정마다 1씩 증가) */
function kstDayIndex(ms: number): number {
  return Math.floor((ms + KST_OFFSET_MS) / DAY_MS);
}

function koTime(hour: number, minute: number): string {
  const period = hour < 12 ? "오전" : hour === 12 ? "낮" : "오후";
  const h = hour > 12 ? hour - 12 : hour === 0 ? 12 : hour;
  return minute ? `${period} ${h}시 ${minute}분` : `${period} ${h}시`;
}

/** 예: '2027년 5월 15일 토요일 낮 12시 30분' (withYear=false면 연도 생략) */
export function formatKoDateTime(iso: string, withYear = true): string {
  const p = kstParts(iso);
  const date = `${p.month}월 ${p.day}일 ${KO_WEEKDAYS[p.weekday]}요일`;
  return `${withYear ? `${p.year}년 ` : ""}${date} ${koTime(p.hour, p.minute)}`;
}

/** 예: '2027.05.15' */
export function formatDotDate(iso: string): string {
  const p = kstParts(iso);
  return [p.year, p.month, p.day].map((n) => String(n).padStart(2, "0")).join(".");
}

/** 예: 'SAT 12:30 PM' */
export function formatEnWeekdayTime(iso: string): string {
  const p = kstParts(iso);
  const h12 = p.hour % 12 === 0 ? 12 : p.hour % 12;
  const ampm = p.hour < 12 ? "AM" : "PM";
  return `${EN_WEEKDAYS[p.weekday]} ${h12}:${String(p.minute).padStart(2, "0")} ${ampm}`;
}

export type Countdown = {
  /** 예식일까지 남은 '달력상' 일수. 양수=전, 0=당일, 음수=후 */
  dday: number;
  /** 'D-23' | 'D-Day' | 'D+3' */
  label: string;
  /** 예식 시각까지 남은 시간. 이미 지났으면 null */
  remaining: { days: number; hours: number; minutes: number; seconds: number } | null;
};

export function getCountdown(targetIso: string, now: number): Countdown {
  const target = new Date(targetIso).getTime();
  const dday = kstDayIndex(target) - kstDayIndex(now);
  const label = dday > 0 ? `D-${dday}` : dday === 0 ? "D-Day" : `D+${-dday}`;

  const diff = target - now;
  const remaining =
    diff > 0
      ? {
          days: Math.floor(diff / DAY_MS),
          hours: Math.floor((diff % DAY_MS) / 3_600_000),
          minutes: Math.floor((diff % 3_600_000) / 60_000),
          seconds: Math.floor((diff % 60_000) / 1000),
        }
      : null;

  return { dday, label, remaining };
}

/** 달력 그리기용: 해당 월 1일의 요일과 일수 */
export function monthGrid(year: number, month: number) {
  const firstWeekday = new Date(Date.UTC(year, month - 1, 1)).getUTCDay();
  const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const cells: (number | null)[] = [
    ...Array.from({ length: firstWeekday }, () => null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];
  while (cells.length % 7) cells.push(null);
  const weeks: (number | null)[][] = [];
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));
  return weeks;
}
