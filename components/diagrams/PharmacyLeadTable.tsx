import { Flow } from "./Flow";

// Redrawn from the take-home build guide and the Part 2 summary (the four layers and the export view).
export const caption = "Sourcing outside Clay, then four column layers from raw data to decisions, and one export view.";

export function PharmacyLeadTable() {
  return (
    <Flow
      steps={[
        { title: "Apify: Maps and site crawl", writes: "an import file" },
        { title: "p1: raw data", writes: "never edited" },
        { title: "p2: cleanup", writes: "formulas only" },
        { title: "p3: owner waterfall", writes: "paid only where needed" },
        { title: "p4: score, tier, channel", writes: "formulas only" },
        {
          title: "My review",
          body: "Spot checks against the Impressum, fixes in override columns, then the export view for HubSpot.",
          human: true,
        },
      ]}
      base={{
        title: "cfg: settings",
        body: "The city and the walking distance live in their own columns, so another city means editing cells, not formulas.",
      }}
    />
  );
}
