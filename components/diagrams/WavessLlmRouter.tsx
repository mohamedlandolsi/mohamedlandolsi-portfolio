import { Shared } from "./Flow";

// Redrawn from the end-of-studies report (section 3.2.2 and Table 3.2, the routing strategy;
// Figure 2.18, the fallback chain), via docs/reference/wavess-facts.md. The report gives each
// provider's role on a path, not the order of the fallbacks, so "or" stands between them.
const LAST_RESORT = "NVIDIA NIM";

const paths = [
  { title: "Classification", when: "Short classification tasks.", models: ["Cerebras", "Groq Fast", LAST_RESORT] },
  { title: "Long context", when: "Requests with a long input.", models: ["Gemini Flash‑Lite", "Groq Scout or Gemini Flash", LAST_RESORT] },
  { title: "General", when: "Every other request.", models: ["Groq Scout", "Groq Fast or Gemini Flash‑Lite", LAST_RESORT] },
];

export function WavessLlmRouter() {
  return (
    <div className="dg dg-lanes">
      <div className="dg-band">
        <span />
        <p className="dg-steps dg-note" data-across="">
          <span>First</span> <span>Then</span> <span>Last resort</span>
        </p>
      </div>
      {paths.map(({ title, when, models }) => (
        <div key={title} className="dg-band">
          <p>
            <span className="dg-title">{title}</span> <span className="dg-note">{when}</span>
          </p>
          <ol className="dg-steps" data-across="">
            {models.map((model) => (
              <li key={model} className="dg-st">
                <span className="dg-mark" aria-hidden="true" />
                <span className="dg-title">{model}</span>
              </li>
            ))}
          </ol>
        </div>
      ))}
      <Shared
        title="Quota counters in Redis"
        body="One per provider per day. A provider close to its daily cap is skipped before it starts refusing calls."
      />
    </div>
  );
}
