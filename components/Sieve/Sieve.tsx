import { getSieve } from "@/lib/content";
import { upperFirst } from "@/lib/format";
import "./sieve.css";

/** One square per company. The squares are decoration for the count beside them. */
function Squares({ count }: { count: number }) {
  return (
    <span className="run-dots" aria-hidden="true">
      {Array.from({ length: count }, (_, index) => (
        <span key={index} className="run-dot" />
      ))}
    </span>
  );
}

/**
 * One real run of the GTM Engine as a unit chart, in its case study until phase 19. Every company is one
 * square in the row of the rule that rejected it; the companies that passed are cyan and lead on to my
 * review. Everything with meaning is text, so the figure reads the same to a screen reader. getSieve
 * fails the build if the counts do not add up.
 */
export function Sieve({ slug }: { slug: string }) {
  const sieve = getSieve(slug);
  const rejected = sieve.rejected.reduce((sum, bin) => sum + bin.count, 0);
  const stages = sieve.next.slice(0, -1);
  const review = sieve.next[sieve.next.length - 1];

  return (
    <figure className="sieve">
      {/* The input over the panel that splits it: the panel says 23 and 354 itself. */}
      <p className="run-stat">
        <span className="run-n">{sieve.input.value}</span>
        <span className="run-l">{upperFirst(sieve.input.label)}</span>
      </p>

      <div className="run-board">
        <div className="run-group run-pass">
          <p className="run-label">
            <span className="run-count">{sieve.passed.value}</span>
            <span className="run-reason">{upperFirst(sieve.passed.label)}</span>
          </p>
          <div className="run-body">
            <Squares count={sieve.passed.value} />
          </div>
          <ol className="run-lane" aria-label="Then">
            {stages.map((stage) => (
              <li key={stage} className="run-stop">
                {stage}
              </li>
            ))}
            <li className="run-review">{review}</li>
          </ol>
        </div>

        <p className="run-divider">
          <span>Rejected by rules, before any AI call</span>
          <span className="run-divider-n">{rejected}</span>
        </p>

        <ul className="run-rejected">
          {sieve.rejected.map((bin) => (
            <li key={bin.reason} className="run-group">
              <p className="run-label">
                <span className="run-count">{bin.count}</span>
                <span className="run-reason">{bin.reason}</span>
                <span className="run-rule">{bin.rule}</span>
              </p>
              <div className="run-body">
                <Squares count={bin.count} />
              </div>
            </li>
          ))}
        </ul>
      </div>

      <figcaption className="type-meta measure mt-4 text-pretty">{sieve.caption}</figcaption>
    </figure>
  );
}
