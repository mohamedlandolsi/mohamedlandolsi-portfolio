import { Flow } from "./Flow";

// Redrawn from the end-of-studies report (section 3.2.1 and Table 3.1, the access control layers).

export function WavessAccess() {
  return (
    <Flow
      steps={[
        { title: "Who is calling?", body: "Token verification" },
        { title: "Which company?", body: "Tenant resolution" },
        { title: "Company access?", body: "Organization entitlement: does it have this product?" },
        { title: "User access?", body: "User entitlement: was this person given it?" },
        { title: "Right role?", body: "Route guard: may this role do this?" },
        { title: "It runs", body: "Business logic", tone: "pass" },
      ]}
    />
  );
}
