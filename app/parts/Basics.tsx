import "@/components/CaseStudy/case.css";
import { Numbers } from "@/components/CaseStudy/Brief";
import { CopyButton } from "@/components/CopyButton/CopyButton";
import { DecisionLog } from "@/components/DecisionLog/DecisionLog";
import { Decision } from "@/components/mdx/Decision";
import { Metric } from "@/components/mdx/Metric";
import { getDecision, getDecisions, getProfile, getProjects } from "@/lib/content";
import { Part } from "./Part";

const TEXTS = [
  ["text", "Text"],
  ["dim", "Quiet text"],
  ["faint", "Quietest text"],
  ["pass", "Passed a check"],
  ["human", "The person"],
];
/** What text stands on. */
const GROUNDS = [
  ["bg", "Page"],
  ["panel", "Panel"],
  ["panel-2", "Code and tooltips"],
];
const MARKS = [
  ["mark", "Mark: passed"],
  ["mark-off", "Mark: not passed"],
  ["human-mark", "Mark: my step"],
  ["plate", "Plate of a model"],
  ["line", "Line"],
  ["line-strong", "Edge of a panel"],
];

export function Colors() {
  return (
    <>
      <div className="grid gap-5 md:grid-cols-3">
        {GROUNDS.map(([ground, name]) => (
          <ul key={ground} className="panel p-6" style={{ background: `var(--color-${ground})` }} aria-label={name}>
            {TEXTS.map(([color, label]) => (
              <li key={color} style={{ color: `var(--color-${color})` }}>
                {label}
              </li>
            ))}
            <li className="mt-5 font-mono text-[0.8125rem] text-dim">--color-{ground}</li>
          </ul>
        ))}
      </div>
      <ul className="mt-10 grid grid-cols-2 gap-5 md:grid-cols-6">
        {MARKS.map(([color, name]) => (
          <li key={color} className="type-meta">
            <span className="mb-3 block h-12 rounded-[3px]" style={{ background: `var(--color-${color})` }} />
            {name}
          </li>
        ))}
      </ul>
    </>
  );
}

const ROLES = [
  ["type-display", "The headline of a page"],
  ["type-chapter", "The title of a part"],
  ["type-entry", "The title of an entry"],
  ["type-number", "1,234"],
  ["", "Running text, at most about 70 characters a line, so that the eye finds the next one without a search."],
  ["type-meta", "What stands beside something: a date, a unit, a caption."],
];

export function Type() {
  return (
    <dl className="grid items-baseline gap-x-10 gap-y-8 md:grid-cols-[9rem_minmax(0,1fr)]">
      {ROLES.map(([name, sample]) => (
        <div key={sample} className="contents">
          <dt className="font-mono text-[0.8125rem] text-dim">{name || "body"}</dt>
          <dd className={`${name} max-w-[60ch]`}>{sample}</dd>
        </div>
      ))}
      <dt className="font-mono text-[0.8125rem] text-dim">code</dt>
      <dd>
        IDs and code are set in Geist Mono: <code>ADR-012</code>
      </dd>
    </dl>
  );
}

export function Controls() {
  const { links } = getProfile();
  const decisions = getDecisions();
  const superseded = decisions.find(({ superseded_by }) => superseded_by) ?? decisions[0];
  const [first, second] = decisions;
  const log = [first, second, superseded].map(({ id, title, status, context, decision, tradeoffs, superseded_by }) => {
    const replacement = superseded_by ? getDecision(superseded_by) : null;
    return { id, title, status, context, decision, tradeoffs, replacement: replacement && { id: replacement.id, title: replacement.title } };
  });
  return (
    <>
      <Part title="Buttons">
        <div className="flex flex-wrap items-center gap-3">
          <a className="button button-primary" href="#buttons">
            Main action
          </a>
          <a className="button" href="#buttons">
            Other action
          </a>
          <CopyButton text={links.email} label="Copy e-mail" status="E-mail address copied" />
          <button type="button" className="model-button">
            Small action
          </button>
        </div>
      </Part>
      <Part title="Links and numbers in a sentence">
        <p className="max-w-[60ch]">
          A link has the color of its text and a thin line, like <a href={links.github}>my GitHub profile</a>. A number from the ledger has a dotted line and shows its
          source: <Metric claim="G3" />.
        </p>
      </Part>
      <Part title="Numbers in a row">
        {/* The row takes its columns from the width of the text of a case study. */}
        <div className="case-text">
          <Numbers rows={getProjects()[0].home.numbers} />
        </div>
      </Part>
      <Part title="A decision in a case study">
        <div className="max-w-[864px]">
          <Decision id={first.id} open />
          <Decision id={superseded.id} />
        </div>
      </Part>
      <Part title="The decision log: field, filters, rows, nothing found">
        <div className="max-w-[864px]">
          <DecisionLog groups={[{ slug: "parts-log", title: "Three decisions", caseStudy: null, decisions: log }]} />
        </div>
      </Part>
    </>
  );
}
