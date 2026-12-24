import { BarPair } from "@/components/charts/BarPair";
import { fillClaims, getClaimData } from "@/lib/content";

interface Props {
  title: string;
  claim: string;
  /** `data` names a number in the data of the claim. The lit bar is the case that counts today. */
  rows: { data: string; label: string; lit?: boolean }[];
}

/** One measure in two cases. */
export function Bars({ title, claim, rows }: Props) {
  const bars = rows.map(({ data, label, lit }) => ({ label, lit, value: getClaimData(claim, data)[data] }));
  const digits = bars.every(({ value }) => Number.isInteger(value)) ? 0 : 1;
  return (
    <figure className="case-figure">
      <figcaption className="case-figure-title">{fillClaims(title)}</figcaption>
      <BarPair rows={bars.map((bar) => ({ ...bar, text: bar.value.toLocaleString("en", { minimumFractionDigits: digits }) }))} />
    </figure>
  );
}
