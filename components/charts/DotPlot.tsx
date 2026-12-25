import type { CSSProperties } from "react";
import "./charts.css";

export interface DotRow {
  name: string;
  note?: string;
  /** One or two results on a scale from 0 to 100. */
  scores: { who: string; score: number }[];
}

const format = (score: number) => (score === 100 ? "100" : score.toFixed(1));

/** Two results per line on one scale. The better one is the stronger dot, with its name above the line. Both carry their name and number. */
export function DotPlot({ rows }: { rows: DotRow[] }) {
  return (
    <div className="dots">
      <dl>
        {rows.map(({ name, note, scores }) => {
          const values = scores.map(({ score }) => score);
          const best = Math.max(...values);
          return (
            <div key={name} className="dots-row">
              <dt>
                {name}
                {note && <small>{note}</small>}
              </dt>
              <dd style={{ "--from": Math.min(...values), "--to": best } as CSSProperties}>
                {scores.map(({ who, score }) => (
                  <span key={who} className="dots-dot" data-best={score === best || undefined} data-edge={score > 90 || undefined} style={{ "--at": score } as CSSProperties}>
                    <span>
                      {who} {format(score)}
                    </span>
                  </span>
                ))}
              </dd>
            </div>
          );
        })}
      </dl>
      <p className="dots-axis" aria-hidden="true">
        <span>0</span>
        <span>50</span>
        <span>100</span>
      </p>
      <p className="dots-key">The higher score stands above the line.</p>
    </div>
  );
}
