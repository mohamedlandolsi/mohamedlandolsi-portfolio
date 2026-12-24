import { Flow } from "./Flow";

// Redrawn from docs/reference/job-radar-spec.md, section 3 (as-built wiring) and section 7 (status column).
export function JobRadarOverview() {
  return (
    <Flow
      steps={[
        { title: "Sources", body: "Each with its own filters." },
        { title: "Filter before the model", body: "Duplicates, age, title and phrases." },
        { title: "Extract and score", body: "Strict JSON, then a weighted formula." },
        { title: "Deliver", body: "To a sheet, an ops tab and Discord." },
        {
          title: "My review",
          body: "I give every match a verdict (good, false positive, applied). The verdicts drive the next tuning change.",
          tone: "human",
        },
      ]}
      base={{
        title: "Config tab",
        body: "Thresholds, keyword lists and weights, with a revision number for every change.",
      }}
    />
  );
}
