import type { CSSProperties } from "react";
import { formatPeriod, MONTHS, withoutNote } from "@/lib/format";
import type { StretchGroup } from "@/lib/timeline";
import "./charts.css";

/** "2025-12" as a count of months. */
const monthNumber = (iso: string) => Number(iso.slice(0, 4)) * 12 + Number(iso.slice(5, 7)) - 1;
const yearOf = (month: number) => Math.floor(month / 12);

/** Work by month: the dates in text, and right under them one square per month, so nobody has to look up a bar on a scale. */
export function Timeline({ groups }: { groups: StretchGroup[] }) {
  const all = groups.flatMap(({ rows }) => rows);
  const first = Math.min(...all.map(({ start }) => monthNumber(start)));
  // Work that still runs ends with the latest month named anywhere, so the page needs no clock.
  const last = Math.max(...all.map(({ start, end }) => monthNumber(end ?? start)));
  const months = Array.from({ length: last + 1 - first }, (_, index) => first + index);
  const years = [...new Set(months.map(yearOf))].map((year) => {
    const own = months.filter((month) => yearOf(month) === year);
    return { year, month: MONTHS[own[0] % 12].slice(0, 3), count: own.length };
  });
  return (
    <div className="timeline">
      {/* A label and not a hidden caption: a browser counts a caption out of the flow as the first row, and the column widths are lost. */}
      <table aria-label="Experience and projects by month" style={{ "--months": months.length, "--breaks": years.length - 1 } as CSSProperties}>
        {groups.map((group) => (
          <tbody key={group.name}>
            <tr>
              <th scope="rowgroup">{group.name}</th>
              <td>
                <span className="timeline-years" aria-hidden="true">
                  {years.map(({ year, month, count }) => (
                    <span key={year} style={{ "--count": count } as CSSProperties}>
                      {/* Up to four squares are too narrow for a name. */}
                      {count > 4 && (
                        <>
                          <span>{month} </span>
                          {year}
                        </>
                      )}
                    </span>
                  ))}
                </span>
              </td>
            </tr>
            {group.rows.map(({ name, note, start, end }) => {
              const role = withoutNote(note);
              return (
                <tr key={name}>
                  <th scope="row">
                    {name}{" "}
                    <span>
                      {role} {role !== note && <span>{note.slice(role.length + 1)}</span>}
                    </span>
                  </th>
                  <td>
                    {formatPeriod(start, end)}
                    <span className="timeline-months" aria-hidden="true">
                      {months.map((month) => (
                        <i
                          key={month}
                          data-on={(month >= monthNumber(start) && month <= (end ? monthNumber(end) : last)) || undefined}
                          data-january={(month > first && month % 12 === 0) || undefined}
                        />
                      ))}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        ))}
      </table>
    </div>
  );
}
