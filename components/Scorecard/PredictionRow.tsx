import type { ReactNode } from "react";
import { Mark } from "@/components/charts/Units";
import { LinkedText } from "@/components/RichText/LinkedText";
import { GRADE_TONES, type Prediction } from "@/lib/scorecard";

const TESTS = [
  ["right", "Right if"],
  ["half", "Half right if"],
  ["wrong", "Wrong if"],
] as const;

/** One prediction: its grade, the claim and its topic, and inside why, the test, the proof and what points the other way. */
export function PredictionRow({ prediction }: { prediction: Prediction }) {
  const { id, claim, topic, grade, gradeLabel, why, test, evidence, otherSide, confidence, firstRound, secondRound, changed, published, originalUrl, pageEditedLater } = prediction;
  // A field without a value has no label either.
  const fields: [string, ReactNode][] = [["Why", why]];
  if (test) {
    fields.push([
      "The test",
      <ul key="test" className="sc-test">
        {TESTS.map(([line, name]) => (
          <li key={line}>
            <b>{name}</b> {test[line]}
          </li>
        ))}
      </ul>,
    ]);
  }
  if (evidence.length > 0) {
    fields.push([
      "Proof",
      <ul key="proof" className="sc-proof" data-search="">
        {evidence.map(({ source, text, url, seller }) => (
          <li key={url + text}>
            <LinkedText text={text} /> <a href={url}>{source}</a>
            {seller === "yes" && (
              <>
                {" "}
                <span className="sc-seller">seller</span>
              </>
            )}
          </li>
        ))}
      </ul>,
    ]);
  }
  if (otherSide) fields.push(["The other side", <LinkedText key="other" text={otherSide} />]);
  if (confidence) fields.push(["How sure", confidence]);
  fields.push([
    "Both rounds",
    <span key="rounds">
      First round: {firstRound}. Second round: {secondRound}.{changed && <span className="sc-changed"> I changed this grade after the second round.</span>}
    </span>,
  ]);
  fields.push([
    "Original",
    <span key="original">
      <a href={originalUrl} className="link">
        Published {published}
      </a>
      {pageEditedLater && ". This page was edited after January 2026."}
    </span>,
  ]);

  return (
    <details
      id={id}
      className="decision sc-row"
      // A link moves focus to the row itself, so the next Tab goes on from here.
      tabIndex={-1}
    >
      <summary>
        <span className="sc-grade">
          <Mark tone={GRADE_TONES[grade]} />
          {gradeLabel}
        </span>
        <span className="decision-title" data-search="">
          {claim}
        </span>
        <span className="sc-topic" data-search="">
          {topic}
        </span>
      </summary>
      <div className="decision-content">
        <dl className="decision-fields">
          {fields.map(([label, value]) => (
            <div key={label}>
              <dt className="spec-label">{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </details>
  );
}
