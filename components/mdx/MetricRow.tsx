import { useId, type CSSProperties } from "react";
import { MetricValue } from "@/components/MetricValue/MetricValue";
import { getClaim, getMetricLabel } from "@/lib/content";
import { Source } from "./Source";
import "./metric-row.css";

function RowMetric({ id }: { id: string }) {
  const claim = getClaim(id);
  const sourceId = useId();
  return (
    <div className="metric-fig metric-block" tabIndex={0} data-tip-host="" aria-describedby={sourceId}>
      <dt className="metric-fig-label">{getMetricLabel(id)}</dt>
      <dd>
        <MetricValue claim={id} className="metric-fig-num" />
        <Source id={sourceId} claim={claim} />
      </dd>
    </div>
  );
}

/**
 * Two to six results, each a number over a short rule: one row of up to five on a wide screen,
 * three by two for six, two columns on a phone. Hover or focus shows the source.
 */
export function MetricRow({ claims }: { claims: string }) {
  const ids = claims.split(",").map((id) => id.trim());
  const columns = ids.length === 6 ? 3 : Math.min(ids.length, 5);
  return (
    <dl className="metric-row" style={{ "--cols": columns } as CSSProperties}>
      {ids.map((id) => (
        <RowMetric key={id} id={id} />
      ))}
    </dl>
  );
}
