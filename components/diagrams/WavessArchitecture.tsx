import { getClaimData } from "@/lib/content";
import { countWord, upperFirst } from "@/lib/format";

// Redrawn from the end-of-studies report (Figure 2.13, federated architecture), via
// docs/reference/wavess-facts.md. No client names.
export const caption = "The platform as delivered. The three drawings on this page are redrawn from my end-of-studies report.";

const services = [
  { title: "Portal", body: "Identity, onboarding and workspaces for every tenant." },
  { title: "Tropicc", body: "LinkedIn content, with retrieval over each client's own material." },
  { title: "Oceanss", body: "GTM intelligence: hiring and market signals, anomaly detection, account scoring." },
];

const { databases } = getClaimData("W2", "databases");
const { providers } = getClaimData("W4", "providers");

/** The names of the model on the cover, with the products behind them. */
const infrastructure = [
  { title: `${upperFirst(countWord(databases))} database`, body: "Supabase PostgreSQL, a schema per service." },
  { title: "Job queue", body: "Redis and ARQ workers for scraping, enrichment and scans." },
  { title: `${providers} LLM providers`, body: "Groq, Cerebras, Gemini and NVIDIA NIM, with quota tracking." },
];

function Layer({ name, parts }: { name: string; parts: { title: string; body: string }[] }) {
  return (
    <div className="dg-band">
      <p className="dg-note">{name}</p>
      <ul className="dg-parts">
        {parts.map(({ title, body }) => (
          <li key={title}>
            <span className="dg-title">{title}</span>
            <span className="dg-note">{body}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function WavessArchitecture() {
  return (
    <div className="dg dg-layers">
      <Layer name="Services" parts={services} />
      <div className="dg-band">
        <p className="dg-note">Shared library</p>
        <p className="dg-core">
          <span className="dg-title">Wavess-Core</span>
          <span className="dg-note">Token verification, tenant resolution, access gating and LLM routing.</span>
        </p>
      </div>
      <Layer name="Infrastructure" parts={infrastructure} />
    </div>
  );
}
