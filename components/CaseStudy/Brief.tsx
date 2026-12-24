import { Fact } from "@/components/Fact/Fact";
import { fillClaims, getMetricLabel } from "@/lib/content";

/** The numbers of a project in one row, each with its source on hover or focus. */
export function Numbers({ claims }: { claims: string }) {
  return (
    <div className="case-numbers">
      {claims.split(",").map((claim) => (
        <Fact key={claim} number={{ claim, label: getMetricLabel(claim) }} />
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
