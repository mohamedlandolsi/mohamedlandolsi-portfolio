import type { CSSProperties } from "react";
import "./charts.css";

interface Props {
  /** `lit` is the case that counts. "pass" says that it is also the one that turned out right. */
  rows: { label: string; value: number; text: string; lit?: boolean | "pass" }[];
  /** What a bar over the whole width stands for. Without it, the longest bar fills the width. */
  full?: number;
}

/** One measure in two cases, mostly before and after. The lit bar is the case that counts today. */
export function BarPair({ rows, full = Math.max(...rows.map(({ value }) => value)) }: Props) {
  return (
    <dl className="bars">
      {rows.map(({ label, value, text, lit }) => (
        <div key={label} data-lit={lit || undefined}>
          <dt>{label}</dt>
          <dd>
            <i style={{ "--share": value / full } as CSSProperties} />
            {text}
          </dd>
        </div>
      ))}
    </dl>
  );
}
