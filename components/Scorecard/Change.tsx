import { getClaim } from "@/lib/content";
import "./scorecard.css";

/** Two large numbers, from the first to the second. Two points need no chart. */
export function Change({ from, to, text }: { from: string; to: string; text: string }) {
  return (
    <div className="case-figure sc-change">
      <p className="type-number">
        {getClaim(from).value} <span aria-hidden="true">→</span>
        <span className="sr-only">to</span> {getClaim(to).value}
      </p>
      <p>{text}</p>
    </div>
  );
}
