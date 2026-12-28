import { fillClaims } from "@/lib/content";

interface Props {
  heads: string[];
  rows: string[][];
  /**
   * Which column takes the room: the first, the last, the last beside narrow ones ("end"), or the same for all, and
   * then two stay side by side on a phone. Otherwise the middle one.
   */
  room?: "first" | "last" | "end" | "same";
}

/** A small table. On a phone every row stands on its own, and each cell says what it is. The roles keep it a table there (case.css). */
export function Rows({ heads, rows, room }: Props) {
  return (
    <table role="table" className="case-table case-figure" data-room={room}>
      <thead role="rowgroup">
        <tr role="row">
          {heads.map((head) =>
            head ? (
              <th key={head} role="columnheader" scope="col">
                {head}
              </th>
            ) : (
              <td key={head} role="cell" />
            ),
          )}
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
