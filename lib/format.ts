export const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

function parts(iso: string): { year: string; month?: number; day?: number } {
  const [year, month, day] = iso.split("-");
  return {
    year,
    month: month ? Number(month) : undefined,
    day: day ? Number(day) : undefined,
  };
}

/** "2026-10-08" becomes "8 October 2026", "2026-10" becomes "October 2026". For prose. */
export function formatDate(iso: string): string {
  const { year, month, day } = parts(iso);
  if (!month || !MONTHS[month - 1]) return iso;
  const name = MONTHS[month - 1];
  return day ? `${day} ${name} ${year}` : `${name} ${year}`;
}

/** "2025-12" becomes "Dec 2025". For tight metadata. */
export function formatMonth(iso: string): string {
  const { year, month } = parts(iso);
  if (!month || !MONTHS[month - 1]) return iso;
  return `${MONTHS[month - 1].slice(0, 3)} ${year}`;
}

/** Two months as one period: "Nov 2026", "Sep to Dec 2026", "Dec 2025 to May 2026". Without an end, "Sep 2026 to present". */
export function formatPeriod(start: string, end: string | null): string {
  if (start === end) return formatMonth(start);
  if (!end) return `${formatMonth(start)} to present`;
  const sameYear = parts(start).year === parts(end).year;
  return `${sameYear ? formatMonth(start).slice(0, 3) : formatMonth(start)} to ${formatMonth(end)}`;
}

const SMALL_NUMBERS = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine"];

/** 3 becomes "three". Counts under ten are written as words in running text; larger ones stay digits. */
export function countWord(count: number): string {
  return SMALL_NUMBERS[count] ?? String(count);
}

/** "moved on to scoring" becomes "Moved on to scoring". */
export function upperFirst(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/** "Signal Machine (prototype)" becomes "Signal Machine". For places where the note stands elsewhere or has no room. */
export function withoutNote(text: string): string {
  return text.split(" (")[0];
}

/** "https://github.com/mohamedlandolsi" becomes "github.com/mohamedlandolsi". For links that must read on paper. */
export function displayUrl(url: string): string {
  return url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");
}
