import { BarPair } from "@/components/charts/BarPair";
import { fillClaims, getClaimData } from "@/lib/content";

interface Props {
  title: string;
  /** The claim of every row that does not name its own. */
  claim?: string;
  /** `data` names a number in the data of the claim. The lit bar is the case that counts today. */
  rows: { claim?: string; data: string; label: string; lit?: boolean }[];
  /** The number a bar over the whole width stands for, so two charts in a row have the same scale. */
  full?: { claim: string; data: string };
}

/** One measure in two or three cases. */
export function Bars({ title, claim = "", rows, full }: Props) {
  const bars = rows.map(({ claim: own = claim, data, label, lit }) => ({ label, lit, value: getClaimData(own, data)[data] }));
  const digits = bars.every(({ value }) => Number.isInteger(value)) ? 0 : 1;
  return (
    <figure className="case-figure">
      <figcaption className="case-figure-title">{fillClaims(title)}</figcaption>
      <BarPair
        rows={bars.map((bar) => ({ ...bar, text: bar.value.toLocaleString("en", { minimumFractionDigits: digits }) }))}
        full={full && getClaimData(full.claim, full.data)[full.data]}
      />
    </figure>
  );
}
