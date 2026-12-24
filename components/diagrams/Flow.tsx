import type { CSSProperties } from "react";

// A pipeline on a hairline track with a square per step: left to right where it fits, top to bottom elsewhere.

export interface FlowStep {
  title: string;
  /** The table or sheet tab this step writes to, by its real name. */
  writes?: string;
  /** A few words, one sentence at most. */
  body?: string;
  /** Where a person decides, or what the steps before lead to. */
  tone?: "human" | "pass";
}

export interface FlowBase {
  title: string;
  body: string;
}

export function Flow({ steps, base }: { steps: FlowStep[]; base?: FlowBase }) {
  // Four steps stand on the columns of the page. With more, the human step gets a wider one for its sentence.
  const many = steps.length > 4;
  const track = {
    "--dg-template": steps.map(({ tone }) => (many && tone === "human" ? "minmax(0, 1.3fr)" : "minmax(0, 1fr)")).join(" "),
    ...(many && { "--dg-space": "20px" }),
  } as CSSProperties;
  return (
    <div className="dg">
      <ol className="dg-steps" style={track}>
        {steps.map(({ title, writes, body, tone }) => (
          <li key={title} className="dg-st" data-tone={tone}>
            <span className="dg-mark" aria-hidden="true" />
            <span className="dg-title">{title}</span>
            {writes && (
              <span className="dg-writes">
                Writes <span>{writes}</span>
              </span>
            )}
            {body && <span className="dg-body">{body}</span>}
          </li>
        ))}
      </ol>
      {base && <Shared {...base} />}
    </div>
  );
}

/** State that all steps share: a line under the whole drawing. */
export function Shared({ title, body }: FlowBase) {
  return (
    <p className="dg-shared">
      <span className="dg-shared-title">{title}</span>
      <span className="dg-note">{body}</span>
    </p>
  );
}
