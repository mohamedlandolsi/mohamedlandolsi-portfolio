import { Fragment } from "react";

/** Text whose lines end between its parts and never inside one: the page sets the spans as inline blocks. */
export function Lines({ of }: { of: string[] }) {
  return of.map((part, index) => (
    <Fragment key={part}>
      {index > 0 && " "}
      <span>{part}</span>
    </Fragment>
  ));
}

export const sentences = (text: string) => text.split(/(?<=\.) /);
