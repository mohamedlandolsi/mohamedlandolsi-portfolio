import { Fragment, type ReactNode } from "react";
import { fillClaims } from "@/lib/content";

interface PartProps {
  id: string;
  /** Short, for the list of sections (read by lib/case-studies.ts). */
  name: string;
  title: string;
  /** The one idea of this part. */
  text?: string;
  /** The first depth that shows it: 1 minute, 5 minutes or everything. */
  from?: "1" | "2" | "3";
  children: ReactNode;
}

/** Two sentences break between them, where both do not fit on one line. */
function Sentences({ children }: { children: string }) {
  const sentences = fillClaims(children).split(/(?<=[.]) /);
  if (sentences.length === 1) return sentences[0];
  return sentences.map((sentence, index) => (
    <Fragment key={sentence}>
      {index > 0 && " "}
      <span>{sentence}</span>
    </Fragment>
  ));
}

/**
 * One part of a case study: a title, one idea and a picture. The section itself has no space around it and
 * carries `data-from`, so nothing is left of it while it is hidden (components/CaseStudy/Reader.tsx).
 */
export function Part({ id, title, text, from = "2", children }: PartProps) {
  return (
    <section id={id} className="case-part" data-from={from === "1" ? undefined : from}>
      <div>
        <h2 className="type-chapter">
          <Sentences>{title}</Sentences>
        </h2>
        {text && (
          <p className="case-key">
            <Sentences>{text}</Sentences>
          </p>
        )}
        {children}
      </div>
    </section>
  );
}

/** The full text of a part. Only "Everything" shows it. */
export function Full({ id, title, children }: { id?: string; title?: string; children: ReactNode }) {
  return (
    <div data-from="3">
      <div className="case-full">
        {title && <h3 id={id}>{title}</h3>}
        {children}
      </div>
    </div>
  );
}
