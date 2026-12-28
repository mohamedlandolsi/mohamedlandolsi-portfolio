import type { ReactNode } from "react";
import { BarPair } from "@/components/charts/BarPair";
import { Mark, UnitRows } from "@/components/charts/Units";
import { LinkedText } from "@/components/RichText/LinkedText";
import { fillClaims, getClaimData } from "@/lib/content";
import { getPrediction, GRADE_TONES } from "@/lib/scorecard";
import "./scorecard.css";

interface Chart {
  title: string;
  claim: string;
  /** `data` names a number in the data of the claim. `lit` is the bar the text talks about. */
  rows: { data: string; label: string; lit?: boolean }[];
  /** One square per thing in place of bars in percent. */
  squares?: boolean;
  note?: string;
}

interface CaseProps {
  /** The prediction, by its ID in content/scorecard.json. Its grade comes from there. */
  id: string;
  /** Its place among the cases. */
  number: number;
  title: string;
  text: string;
  /** What points the other way. */
  other: string;
  sources: string;
  chart: Chart;
}

function CaseChart({ title, claim, rows, squares, note, right }: Chart & { right: boolean }) {
  const numbers = rows.map(({ data, label, lit }) => ({ label, lit, value: getClaimData(claim, data)[data] }));
  return (
    <figure className="sc-chart">
      <figcaption className="case-figure-title">{title}</figcaption>
      {squares ? (
        <UnitRows rows={numbers.map(({ label, value }) => ({ label, count: value }))} />
      ) : (
        // The bar the text talks about has the color of the grade, so no wrong prediction shows a mint bar.
        <BarPair rows={numbers.map(({ label, value, lit }) => ({ label, value, text: `${value}%`, lit: lit && right ? "pass" : lit }))} />
      )}
      {note && <p className="sc-note">{fillClaims(note)}</p>}
    </figure>
  );
}

/** One prediction up close: its grade, what the numbers say, what points the other way, and a small chart. */
export function Case({ id, number, title, text, other, sources, chart }: CaseProps) {
  const { grade, gradeLabel } = getPrediction(id);
  return (
    <article className="sc-case">
      <header>
        <p className="sc-case-line">
          <span>Case {number}</span>
          <span className="sc-grade">
            <Mark tone={GRADE_TONES[grade]} />
            {gradeLabel}
          </span>
          <a href={`#${id}`} className="link sc-id">
            {id}
          </a>
        </p>
        <h3>{title}</h3>
      </header>
      <div className="sc-case-text">
        <p>{fillClaims(text)}</p>
        <p className="sc-other">
          <b>The other side.</b> {fillClaims(other)}
        </p>
        <p className="sc-note">
          <LinkedText text={sources} />
        </p>
      </div>
      <CaseChart {...chart} right={grade === "right"} />
    </article>
  );
}

export function Cases({ children }: { children: ReactNode }) {
  return <div className="sc-cases">{children}</div>;
}
