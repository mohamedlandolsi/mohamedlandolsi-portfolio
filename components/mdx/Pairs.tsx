import { fillClaims } from "@/lib/content";

/** Short points: what each is about, and beside it the sentence or two that say it. */
export function Pairs({ rows }: { rows: [name: string, text: string][] }) {
  return (
    <dl className="case-pairs case-figure">
      {rows.map(([name, text]) => (
        <div key={name}>
          <dt>{name}</dt>
          <dd>{fillClaims(text)}</dd>
        </div>
      ))}
    </dl>
  );
}
