import { fillClaims } from "@/lib/content";
import { Flow } from "./Flow";

// Redrawn from the job-radar README (architecture and "The three gates") and the v2 Runbook.
export function JobRadarV2() {
  return (
    <Flow
      steps={[
        { title: "Gate A: metadata", body: fillClaims("Title, role, age and region of {J17} postings a run.") },
        { title: "Gate B: description", body: "Experience, language, visa and pay." },
        { title: "Gate C: LLM re‑check", body: fillClaims("At most {J12} postings a run, and the score must clear the minimum.") },
        {
          title: "My review",
          body: "A verdict on each match, and a flag on any drop that should have passed.",
          tone: "human",
        },
      ]}
      base={{
        title: "Neon Postgres",
        body: "The ledger of every posting, the matches, the runs and the versioned config.",
      }}
    />
  );
}
