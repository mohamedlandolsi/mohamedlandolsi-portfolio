import { UnitRows, type Tone } from "@/components/charts/Units";
import { fillClaims, getClaimData } from "@/lib/content";

interface Props {
  title?: string;
  /** The claim of every row that does not name its own. */
  claim?: string;
  /** `data` names a number in the data of the claim. */
  rows: { claim?: string; data: string; label: string; tone?: Tone }[];
}

/** What a total is made of. One square is one item. */
export function Counts({ title, claim = "", rows }: Props) {
  return (
    <figure className="case-figure">
      {title && <figcaption className="case-figure-title">{fillClaims(title)}</figcaption>}
      <UnitRows rows={rows.map(({ claim: own = claim, data, label, tone }) => ({ count: getClaimData(own, data)[data], label, tone }))} />
    </figure>
  );
}
