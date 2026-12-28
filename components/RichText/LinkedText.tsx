import { Fragment } from "react";

/** Plain text from content/ with Markdown links in it: "graded in [one report](https://...)". */
export function LinkedText({ text }: { text: string }) {
  // Every match gives two parts, so the list runs: text, label, address, text, and so on.
  const parts = text.split(/\[([^\]]+)\]\(([^)\s]+)\)/);
  return (
    <>
      {parts.map((part, index) =>
        index % 3 === 0 ? (
          <Fragment key={index}>{part}</Fragment>
        ) : index % 3 === 1 ? (
          <a key={index} href={parts[index + 1]}>
            {part}
          </a>
        ) : null,
      )}
    </>
  );
}
