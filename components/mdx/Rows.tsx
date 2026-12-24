import { fillClaims } from "@/lib/content";

/** A small table. On a phone every row stands on its own, and each cell says what it is. The roles keep it a table there (case.css). */
export function Rows({ heads, rows }: { heads: string[]; rows: string[][] }) {
  return (
    <table role="table" className="case-table case-figure">
      <thead role="rowgroup">
        <tr role="row">
          {heads.map((head) => (
            <th key={head} role="columnheader" scope="col">
              {head}
            </th>
          ))}
        </tr>
      </thead>
      <tbody role="rowgroup">
        {rows.map(([name, ...cells]) => (
          <tr key={name} role="row">
            <th role="rowheader" scope="row">
              {fillClaims(name)}
            </th>
            {cells.map((cell, index) => (
              <td key={heads[index + 1]} role="cell" data-head={heads[index + 1]}>
                {fillClaims(cell)}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
