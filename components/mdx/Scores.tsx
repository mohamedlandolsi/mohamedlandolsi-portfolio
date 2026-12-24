import { DotPlot } from "@/components/charts/DotPlot";
import { getClaim, getClaimData } from "@/lib/content";

interface Props {
  /** Who was compared. A claim holds a score under each name in lower case. */
  names: string[];
  rows: { claim: string; name: string; note?: string }[];
}

/** Two candidates on several tests, on one scale from 0 to 100. */
export function Scores({ names, rows }: Props) {
  return (
    <figure className="case-figure">
      <DotPlot
        rows={rows.map(({ claim, name, note }) => ({
          name,
          note,
          scores: names.filter((who) => getClaim(claim).data?.[who.toLowerCase()] !== undefined).map((who) => ({ who, score: getClaimData(claim, who.toLowerCase())[who.toLowerCase()] })),
        }))}
      />
    </figure>
  );
}
