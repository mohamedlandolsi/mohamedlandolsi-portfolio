import { Flow } from "./Flow";

// Redrawn from the signal-machine README ("How it works" flowchart and steps).
export function SignalMachine() {
  return (
    <Flow
      steps={[
        { title: "Collect", body: "Two job searches, the past week." },
        { title: "Volume check", body: "An empty search stops the run." },
        { title: "Normalize", body: "Every post in one format." },
        { title: "Free checks", body: "A drop keeps its reason." },
        { title: "Score", body: "One row per company." },
        { title: "Route", body: "One of four sheet tabs." },
        {
          title: "To a person",
          body: "Tier 1 only: a Slack alert with the score breakdown. Nothing is sent automatically.",
          tone: "human",
        },
      ]}
      base={{
        title: "Memory table",
        body: "Remembers each company and signal, so a later run does not route the same company twice or contact a company already handed on.",
      }}
    />
  );
}
