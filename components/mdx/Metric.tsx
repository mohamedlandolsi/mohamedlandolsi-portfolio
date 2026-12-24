import { useId } from "react";
import { getClaim } from "@/lib/content";
import { Source } from "./Source";

/** A claim's own phrase inside a sentence. Hover or focus shows the source. A number on its own is a Fact. */
export function Metric({ claim: id }: { claim: string }) {
  const claim = getClaim(id);
  const sourceId = useId();
  return (
    <span className="metric-inline" tabIndex={0} data-tip-host="" aria-describedby={sourceId}>
      {claim.inline}
      <Source id={sourceId} claim={claim} />
    </span>
  );
}
