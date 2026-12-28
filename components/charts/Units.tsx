import "./charts.css";

/** Did not pass, passed, or was my own step. A graded thing can also be half right, wrong or without a grade. */
export type Tone = "off" | "pass" | "human" | "half" | "wrong" | "none";

/** One square beside a word, which says the same. */
export function Mark({ tone }: { tone: Tone }) {
  return <i className="unit-mark" data-tone={tone} aria-hidden="true" />;
}

/**
 * One square is one thing. A line of squares breaks after a round number, so it can be counted. The
 * squares are for the eye only: the number always stands in text beside them.
 */
export function Units({ parts }: { parts: { count: number; tone: Tone }[] }) {
  return (
    <div className="units" aria-hidden="true">
      <div>{parts.flatMap(({ count, tone }, part) => Array.from({ length: count }, (_, index) => <i key={`${part} ${index}`} data-tone={tone} />))}</div>
    </div>
  );
}

/** What the colors of the squares mean. */
export function UnitKey({ items }: { items: { tone: Tone; label: string }[] }) {
  return (
    <p className="unit-key">
      {items.map(({ tone, label }) => (
        <span key={tone}>
          <i data-tone={tone} aria-hidden="true" />
          {label}
        </span>
      ))}
    </p>
  );
}

/** What happened to every item of a run: how many, why, and one square for each. */
export function UnitRows({ rows }: { rows: { count: number; label: string; tone?: Tone }[] }) {
  return (
    <ul className="unit-rows">
      {rows.map(({ count, label, tone = "off" }) => (
        <li key={label}>
          <p>
            <b>{count}</b> <span>{label}</span>
          </p>
          <Units parts={[{ count, tone }]} />
        </li>
      ))}
    </ul>
  );
}
