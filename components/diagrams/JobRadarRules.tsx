import { Flow } from "./Flow";

// Redrawn from the job-radar README (versioned config) and the v2 Runbook.
export function JobRadarRules() {
  return (
    <Flow
      steps={[
        { title: "I change a rule", body: "In the console, with a new revision and a note.", tone: "human" },
        { title: "Postgres checks it", body: "The rules that must hold, and the free-tier budgets." },
        { title: "The next run uses it", body: "Every run records the revision it used." },
        { title: "Precision per revision", body: "From my own verdict on each match." },
      ]}
      base={{
        title: "Earlier drops",
        body: "A new revision checks them again while they are still listed, so a relaxed rule brings postings back.",
      }}
    />
  );
}
