import { fillClaims } from "@/lib/content";
import { Flow } from "./Flow";

// The six steps of the scorecard, from the text of its case study.
export function PredictionScorecard() {
  return (
    <Flow
      steps={[
        { title: "Collect", body: fillClaims("{C1} predictions from {C1.pages} pages, published between October 2025 and January 2026.") },
        { title: "Write the test", body: "What would make it right, half right or wrong." },
        { title: "Grade", body: "An AI agent looks for 2026 proof and gives a grade." },
        { title: "Grade again", body: "Three new agents share the list and grade it all again. They don't see the first grades." },
        { title: "My review", body: fillClaims("The rounds differ on {C4.different} predictions. I approve three changes."), tone: "human" },
        { title: "Count", body: "A script adds up every number." },
      ]}
      base={{
        title: "The rules",
        body: "Only 2026 data decides. Right and wrong need two sources from different organisations. For jobs, count people, not job ads.",
      }}
    />
  );
}
