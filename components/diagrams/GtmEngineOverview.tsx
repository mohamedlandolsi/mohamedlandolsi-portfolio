import { Flow } from "./Flow";

// Redrawn from docs/reference/gtm-engine-architecture.md (first diagram and the run order table),
// with the Sprint 10 move of config, drafts and review into Neon Postgres. The Discord digest step
// was retired in Sprint 12, and the Claude agent (Sprint 17) writes into Postgres through one function.
export const caption = "One engine cycle in run order.";

export function GtmEngineOverview() {
  return (
    <Flow
      steps={[
        { title: "Engine: find and filter", writes: "contacts_queue" },
        { title: "Contact finder", writes: "contact_results" },
        { title: "Engine: draft and check", writes: "outreach_queue" },
        {
          title: "My review",
          body: "I approve, edit or reject each draft in the console, and send it myself.",
          tone: "human",
        },
      ]}
      base={{
        title: "Google Sheets and Neon Postgres",
        body: "Sheets holds the engine's accounts, contacts, queues and Clay hand-offs, mirrored into Postgres. Postgres holds config, drafts, every review decision and the Claude agent's leads, which arrive only through one ingest function.",
      }}
    />
  );
}
