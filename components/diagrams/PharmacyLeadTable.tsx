import { Flow } from "./Flow";

// Redrawn from the take-home build guide and the Part 2 summary (the four layers and the export view).
export function PharmacyLeadTable() {
  return (
    <Flow
      steps={[
        { title: "Apify crawl", body: "Google Maps and each site, into one file." },
        { title: "p1: raw data", body: "Never edited." },
        { title: "p2: cleanup", body: "Formulas only." },
        { title: "p3: find owners", body: "Paid only where needed." },
        { title: "p4: decide", body: "Score, tier and channel, by formula." },
        {
          title: "My review",
          body: "Spot checks against the Impressum, fixes in override columns, then the export view for HubSpot.",
          tone: "human",
        },
      ]}
      base={{
        title: "cfg: settings",
        body: "The city and the walking distance live in their own columns, so another city means editing cells, not formulas.",
      }}
    />
  );
}
