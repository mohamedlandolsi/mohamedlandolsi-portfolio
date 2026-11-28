import type { CSSProperties } from "react";

// A pipeline as a numbered stepper in the console style: a hairline track with a numbered node per
// step, left to right from 1024px and top to bottom below. Machine steps show a title and what
// they hand on; only the human step carries a sentence, and only it is amber.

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
  // The step where a person decides carries a sentence, so it gets a wider column.
  const template = steps.map((step) => (step.human ? "minmax(0, 1.3fr)" : "minmax(0, 1fr)")).join(" ");
  return (
    <div className="dg" style={{ "--dg-steps": steps.length, "--dg-template": template } as CSSProperties}>
      <ol className="dg-steps">
        {steps.map((step, index) => (
          <li key={step.title} className={step.human ? "dg-st dg-st-human" : "dg-st"}>
            <span className="dg-num" aria-hidden="true">
              {String(index + 1).padStart(2, "0")}
            </span>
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
