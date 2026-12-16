import { Flow } from "./Flow";

// Redrawn from the signal-machine README ("How it works" flowchart and steps).
export const caption = "Cheap checks first, a rule-based score, and one destination per company.";

export function SignalMachine() {
  return (
    <Flow
      steps={[
        { title: "Collect job posts", writes: "raw posts" },
        { title: "Volume check" },
        { title: "Normalize" },
        { title: "Free checks", writes: "drops with a reason" },
        { title: "Score and merge", writes: "one row per company" },
        { title: "Route", writes: "four sheet tabs" },
        {
          title: "Tier 1 reaches a person",
          body: "A Slack alert with the score breakdown. Nothing is sent automatically.",
          human: true,
        },
      ]}
      base={{
        title: "Memory table",
        body: "Remembers each company and signal, so a later run does not route the same company twice or contact a company already handed on.",
      }}
    />
  );
}
