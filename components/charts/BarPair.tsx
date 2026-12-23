import type { CSSProperties } from "react";
import "./charts.css";

/** One measure in two cases, mostly before and after. The lit bar is the case that counts today. */
export function BarPair({ rows }: { rows: { label: string; value: number; text: string; lit?: boolean }[] }) {
  const longest = Math.max(...rows.map(({ value }) => value));
  return (
    <dl className="bars">
      {rows.map(({ label, value, text, lit }) => (
        <div key={label} data-lit={lit || undefined}>
          <dt>{label}</dt>
          <dd>
            <i style={{ "--share": value / longest } as CSSProperties} />
            {text}
          </dd>
        </div>
      ))}
    </dl>
  );
}
