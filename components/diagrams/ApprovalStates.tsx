import { Flow } from "./Flow";

// The states of a draft and every way between them, as the approval function in Postgres allows them (ADR-S10-2).
export const caption = "Asking for a re-draft replaces any draft that is not sent yet. The old one is superseded, and that is final.";

export function ApprovalStates() {
  return (
    <Flow
      steps={[
        { title: "Pending", body: "A new draft." },
        { title: "I approve it", body: "Or I edit it, and it needs approval again. Or I reject it, and it can be reopened.", tone: "human" },
        { title: "Approved", body: "An edit sends it back.", tone: "pass" },
        { title: "I send it by hand", tone: "human" },
        { title: "Sent", tone: "pass" },
      ]}
    />
  );
}
