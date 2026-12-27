import { UnitKey, UnitRows } from "@/components/charts/Units";
import { getSieve } from "@/lib/content";
import { upperFirst } from "@/lib/format";

/** The rules of a run in the order they ran. */
export function getRules(project: string) {
  const { order, rejected } = getSieve(project);
  return order.rules.flatMap((key) => rejected.filter(({ short }) => short === key));
}

/** One real run as a chart: what each rule rejected, and what passed. One square is one company. */
export function RuleChart({ project, id }: { project: string; id?: string }) {
  const { passed, caption } = getSieve(project);
  return (
    <figure id={id} className="case-figure">
      <UnitRows
        rows={[
          ...getRules(project).map(({ count, short }) => ({ count, label: `rejected: ${short}` })),
          { count: passed.value, label: passed.label, tone: "pass" as const },
        ]}
      />
      <UnitKey
        items={[
          { tone: "off", label: "rejected by a rule" },
          { tone: "pass", label: passed.label },
        ]}
      />
      <figcaption>{caption}</figcaption>
    </figure>
  );
}

/** What each rule asks for, and what waits for a company that passes them all. */
export function RuleList({ project }: { project: string }) {
  const { next } = getSieve(project);
  return (
    <>
      <dl className="case-pairs">
        {getRules(project).map(({ reason, rule }) => (
          <div key={reason}>
            <dt>{reason}</dt>
            <dd>{rule}</dd>
          </div>
        ))}
      </dl>
      <p>What passes goes on to these steps, in this order:</p>
      <ol>
        {next.map((step) => (
          <li key={step}>{upperFirst(step)}</li>
        ))}
      </ol>
    </>
  );
}
