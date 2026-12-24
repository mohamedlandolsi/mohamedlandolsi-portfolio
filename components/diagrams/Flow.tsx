import type { CSSProperties } from "react";

// A pipeline on a hairline track with a square per step, left to right from 1024px and top to bottom below.
// Machine steps show a title and what they hand on; only the human step carries a sentence and an amber ring.

export interface FlowStep {
  title: string;
  /** Only for the human step: the numbered list under the diagram explains the machine steps. */
  body?: string;
  /** What this step hands to the next one (a sheet tab, a queue). */
  writes?: string;
  /** A person decides here. */
  human?: boolean;
}

export interface FlowBase {
  title: string;
  body: string;
  /** Kept for the callers; the shared state now always spans the whole track. */
  span?: [number, number];
}

export function Flow({ steps, base }: { steps: FlowStep[]; base?: FlowBase }) {
  // Four steps stand on the columns of the page. With more, the step that carries a sentence gets a wider one.
  const many = steps.length > 4;
  const template = steps.map(({ human }) => (many && human ? "minmax(0, 1.3fr)" : "minmax(0, 1fr)")).join(" ");
  return (
    <div className="dg" style={{ "--dg-steps": steps.length, "--dg-template": template, "--dg-space": many ? "20px" : "32px" } as CSSProperties}>
      <ol className="dg-steps">
        {steps.map((step) => (
          <li key={step.title} className={step.human ? "dg-st dg-st-human" : "dg-st"}>
            <span className="dg-mark" aria-hidden="true" />
            <span className="dg-st-title">{step.title}</span>
            {step.writes && (
              <span className="dg-st-writes">
                Writes <span className="dg-st-what">{step.writes}</span>
              </span>
            )}
            {step.body && <span className="dg-st-body">{step.body}</span>}
          </li>
        ))}
      </ol>
      {base && (
        <p className="dg-shared">
          <span className="dg-shared-title">{base.title}</span>
          <span className="dg-shared-body">{base.body}</span>
        </p>
      )}
    </div>
  );
}
