import Link from "next/link";
import { Fact } from "@/components/Fact/Fact";
import { getDecision, getDecisions, getProfile } from "@/lib/content";
import { countWord, upperFirst } from "@/lib/format";
import "./rules.css";

/** What I hold on to in every build: the rule, the number that shows it and the decision behind it. */
export function Rules() {
  const { principles } = getProfile();
  return (
    <section id="how-i-work" className="shell shell-wide chapter" aria-labelledby="rules-title">
      <h2 id="rules-title" className="type-chapter">
        {upperFirst(countWord(principles.length))} rules I build by
      </h2>
      <ul className="rules">
        {principles.map(({ title, text, proof, decision }) => {
          const { id } = getDecision(decision);
          return (
            <li key={title}>
              <h3>{title}</h3>
              <p>{text}</p>
              <Fact number={proof} />
              <p>
                <Link href={`/decisions#${id}`} className="link rules-link">
                  Decision <span className="font-mono">{id}</span>
                </Link>
              </p>
            </li>
          );
        })}
      </ul>
      <p className="rules-log">
        <b>{getDecisions().length}</b> decisions are in the log, each with its trade-off. <Link href="/decisions">Open the decision log</Link>
      </p>
    </section>
  );
}
