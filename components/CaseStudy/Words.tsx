import type { ReactNode } from "react";

/** The words of a field, for readers who do not work in it. Closed at every reading time (Reader.tsx), so nobody has to pass it. */
export function Words({ title, children }: { title: string; children: ReactNode }) {
  return (
    <details className="case-story case-words" data-closed="">
      <summary>
        <b>{title}</b>
      </summary>
      <div>{children}</div>
    </details>
  );
}
