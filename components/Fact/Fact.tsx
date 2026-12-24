import { useId } from "react";
import { Source } from "@/components/mdx/Source";
import { getClaim, getHomeNumber, type HomeNumber } from "@/lib/content";
import "./fact.css";

/** A number from the claim ledger over the few words that say what it counts. Hover or focus shows the source. */
export function Fact({ number }: { number: HomeNumber }) {
  const sourceId = useId();
  return (
    <p className="fact" tabIndex={0} data-tip-host="" aria-describedby={sourceId}>
      <b>{getHomeNumber(number)}</b> <span>{number.label}</span>
      <Source id={sourceId} claim={getClaim(number.claim)} />
    </p>
  );
}
