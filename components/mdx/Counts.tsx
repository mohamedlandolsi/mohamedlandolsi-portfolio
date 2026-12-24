import { UnitRows, type Tone } from "@/components/charts/Units";
import { fillClaims, getClaimData } from "@/lib/content";

interface Props {
  title?: string;
  claim: string;
  /** `data` names a number in the data of the claim. */
  rows: { data: string; label: string; tone?: Tone }[];
}

/** What a total is made of. One square is one item. */
export function Counts({ title, claim, rows }: Props) {
  return (
    <figure className="case-figure">
      {title && <figcaption className="case-figure-title">{fillClaims(title)}</figcaption>}
      <UnitRows rows={rows.map(({ data, label, tone }) => ({ count: getClaimData(claim, data)[data], label, tone }))} />
    </figure>
  );
}
