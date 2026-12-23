import type { CSSProperties } from "react";
import { formatMonth } from "@/lib/format";
import type { Stretch } from "@/lib/timeline";
import "./charts.css";

/** "2025-12" as a count of months. */
const monthNumber = (iso: string) => Number(iso.slice(0, 4)) * 12 + Number(iso.slice(5, 7)) - 1;
const monthName = (month: number) => formatMonth(`${Math.floor(month / 12)}-${String((month % 12) + 1).padStart(2, "0")}`);
const percent = (share: number) => `${(share * 100).toFixed(2)}%`;

/** Work by month, newest first. The dates stand in text; the bars show what ran side by side. */
export function Timeline({ rows }: { rows: Stretch[] }) {
  const first = Math.min(...rows.map(({ start }) => monthNumber(start)));
  // Work that still runs ends with the latest month named anywhere, so the page needs no clock.
  const last = Math.max(...rows.map(({ start, end }) => monthNumber(end ?? start)));
  const span = last + 1 - first;
  const januaries = Array.from({ length: span }, (_, index) => first + index).filter((month) => month % 12 === 0 && month > first && month < last);
  return (
    <div className="timeline">
      <ul>
        {rows.map(({ name, note, start, end }) => {
          const until = end ? formatMonth(end) : "present";
          const from = monthNumber(start);
          const to = end ? monthNumber(end) : last;
          return (
            <li key={name}>
              <p>
                <b>{name}</b> <span>{note}</span>
              </p>
              <p className="timeline-when">{start === end ? formatMonth(start) : `${formatMonth(start)} to ${until}`}</p>
              <div className="timeline-track" aria-hidden="true">
                <i style={{ "--start": percent((from - first) / span), "--length": percent((to + 1 - from) / span) } as CSSProperties} />
              </div>
            </li>
          );
        })}
      </ul>
      <p className="timeline-axis" aria-hidden="true">
        <span>{monthName(first)}</span>
        {januaries.map((month) => (
          <span key={month} style={{ left: percent((month - first) / span) }}>
            {monthName(month)}
          </span>
        ))}
        <span className="timeline-end">{monthName(last)}</span>
      </p>
    </div>
  );
}
