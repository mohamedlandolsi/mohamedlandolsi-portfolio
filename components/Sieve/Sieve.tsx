import Link from "next/link";
import type { CSSProperties } from "react";
import { getSieve } from "@/lib/content";
import { SieveAnimator } from "./SieveAnimator";
import "./sieve.css";

const ID = "sieve";

const upperFirst = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

/** One square per company. The squares are decoration for the count beside them. */
function Squares({ count, group }: { count: number; group: number }) {
  return (
    <span className="run-dots" aria-hidden="true">
      {Array.from({ length: count }, (_, index) => (
        <span key={index} className="run-dot" data-g={group} />
      ))}
    </span>
  );
}

/**
 * The hero visual: one real run of the GTM Engine as a unit chart. Every company is one square,
 * sorted into the row of the rule that rejected it; the companies that passed glow cyan and lead
 * on to my review. Everything with meaning is text, so the figure reads the same to a screen
 * reader and without JavaScript. Server-rendered in its final state; SieveAnimator sorts a
 * mixed field into these rows once (home page only: `animate={false}` keeps the final state,
 * as in case studies). getSieve fails the build if the counts do not add up.
 */
export function Sieve({ slug, animate = true }: { slug: string; animate?: boolean }) {
  const sieve = getSieve(slug);
  const rejected = sieve.rejected.reduce((sum, bin) => sum + bin.count, 0);
  const stages = sieve.next.slice(0, -1);
  const review = sieve.next[sieve.next.length - 1];

  return (
    <>
      <figure id={ID} data-sieve="final" className="sieve" suppressHydrationWarning>
        {/* The input over the panel that splits it: the panel says 23 and 354 itself. */}
        <p className="run-stat">
          <span className="run-n">{sieve.input.value}</span>
          <span className="run-l">{upperFirst(sieve.input.label)}</span>
        </p>

        <div className="run-board">
          <div className="run-group run-pass">
            <p className="run-label">
              <span className="run-count" data-count={sieve.passed.value} data-group="-1">
                {sieve.passed.value}
              </span>
              <span className="run-reason">{upperFirst(sieve.passed.label)}</span>
            </p>
            <div className="run-body">
              <Squares count={sieve.passed.value} group={-1} />
            </div>
            <ol className="run-lane" aria-label="Then">
                {stages.map((stage, index) => (
                  <li key={stage} className="run-stop" style={{ "--i": index } as CSSProperties}>
                    {stage}
                  </li>
                ))}
                <li className="run-review" style={{ "--i": stages.length } as CSSProperties}>
                  {review}
                </li>
              </ol>
          </div>

          <p className="run-divider">
            <span>Rejected by rules, before any AI call</span>
            <span className="run-divider-n">{rejected}</span>
          </p>

          <ul className="run-rejected">
            {sieve.rejected.map((bin, index) => (
              <li key={bin.reason} className="run-group">
                <p className="run-label">
                  <span className="run-count" data-count={bin.count} data-group={index}>
                    {bin.count}
                  </span>
                  <span className="run-reason">{bin.reason}</span>
                  <span className="run-rule">{bin.rule}</span>
                </p>
                <div className="run-body">
                  <Squares count={bin.count} group={index} />
                </div>
              </li>
            ))}
          </ul>
        </div>

        <figcaption className="type-meta measure mt-4 text-pretty">
          {sieve.caption}
          {/* On the home page the caption points to the case study; inside it, it does not need to. */}
          {animate && (
            <>
              {" "}
              <Link href={`/work/${slug}#what-i-built`}>How the gates work</Link>
            </>
          )}
        </figcaption>
      </figure>
      {animate && <SieveAnimator id={ID} sieve={sieve} />}
    </>
  );
}
