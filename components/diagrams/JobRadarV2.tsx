import { Flow } from "./Flow";

// Redrawn from the job-radar README (architecture and "The three gates") and the v2 Runbook.
export const caption = "Version 2: three gates in front of the model, and a ledger that keeps every drop.";

export function JobRadarV2() {
  return (
    <Flow
      steps={[
        { title: "Sources", writes: "postings to the ledger" },
        { title: "Gate A: metadata" },
        { title: "Gate B: description" },
        { title: "Gate C: LLM re-check and score", writes: "matches" },
        {
          title: "My review",
          body: "A verdict on each match, and a flag on any drop that should have passed.",
          human: true,
        },
      ]}
      base={{
        title: "Neon Postgres",
        body: "Funnel ledger, matches, runs and versioned config. Every drop keeps its rule and the text that triggered it.",
      }}
    />
  );
}
