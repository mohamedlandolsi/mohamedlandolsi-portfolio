import { Fact } from "@/components/Fact/Fact";
import { fillClaims, getMetricLabel, type HomeNumber } from "@/lib/content";

interface NumbersProps {
  /** Claims, with the label the project gives them. */
  claims?: string;
  /** Or numbers with a label written for this place. */
  rows?: HomeNumber[];
}

/** The numbers of a project in one row, each with its source on hover or focus. */
export function Numbers({ claims = "", rows = claims.split(",").map((claim) => ({ claim, label: getMetricLabel(claim) })) }: NumbersProps) {
  return (
    <div className="case-numbers">
      {rows.map((number) => (
        <Fact key={number.label} number={number} />
      ))}
    </div>
  );
}

/** The whole story in three short texts. */
export function Brief({ problem, built, happened }: { problem: string; built: string; happened: string }) {
  const texts = [
    ["The problem", problem],
    ["What I built", built],
    ["What happened", happened],
  ];
  return (
    <div className="case-brief">
      {texts.map(([title, text]) => (
        <div key={title}>
          <h3>{title}</h3>
          <p>{fillClaims(text)}</p>
        </div>
      ))}
    </div>
  );
}
