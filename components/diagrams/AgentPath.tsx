import { Flow } from "./Flow";

// The scheduled Claude agent and the one function it may write through (ADR-133, ADR-135).
export function AgentPath() {
  return (
    <Flow
      steps={[
        { title: "Claude agent", body: "Scheduled, reads the web." },
        {
          title: "One Postgres function",
          body: "Logs every call, and checks each lead:",
          checks: ["recomputes the score from its parts", "removes duplicates by domain, LinkedIn and email", "rejects companies that sell sales tech"],
        },
        { title: "My review", body: "In the console.", tone: "human" },
      ]}
    />
  );
}
