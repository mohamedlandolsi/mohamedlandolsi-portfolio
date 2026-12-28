import type { CSSProperties } from "react";
import type { ToolUse } from "@/lib/tools";
import "./charts.css";

/** Room for a name on a phone, where it breaks at a space or a soft hyphen: a column with a long word is a little wider. */
const share = (name: string) => `minmax(0, ${4 + Math.max(...name.split(/[ \u00ad]/).map(({ length }) => length))}fr)`;

/**
 * Which tool was used where: one line per tool, one column per project.
 * The roles are written out because the phone layout sets display: grid, and some browsers then drop them.
 */
export function ToolGrid({ projects, tools }: { projects: string[]; tools: ToolUse[] }) {
  return (
    <table role="table" className="tool-grid" style={{ "--columns": projects.map(share).join(" ") } as CSSProperties}>
      <thead role="rowgroup">
        <tr role="row">
          <td role="cell" />
          {projects.map((name) => (
            <th key={name} role="columnheader" scope="col">
              {name}
            </th>
          ))}
        </tr>
      </thead>
      <tbody role="rowgroup">
        {tools.map(({ name, used }) => (
          <tr key={name} role="row">
            <th role="rowheader" scope="row">
              {name}
            </th>
            {used.map((yes, index) => (
              <td key={projects[index]} role="cell" data-used={yes || undefined}>
                <span className="sr-only">{yes ? "yes" : "no"}</span>
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
