import { UnitKey, Units, type Tone } from "@/components/charts/Units";
import { fillClaims, getClaimData } from "@/lib/content";

interface Share {
  claim: string;
  /** Names of two numbers in the data of the claim: the part, and all of them. */
  part: string;
  all: string;
  tone: Tone;
}

interface Props {
  heads: string[];
  rows: { name: string; note?: string; shares: Share[] }[];
  /** What the colors of the squares mean. */
  tones: Partial<Record<Tone, string>>;
}

/** How many of how many, for several groups side by side. One square is one item. */
export function Shares({ heads, rows, tones }: Props) {
  return (
    <figure className="case-figure">
      <table role="table" className="case-table case-shares">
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
          {rows.map(({ name, note, shares }) => (
            <tr key={name} role="row">
              <th role="rowheader" scope="row">
                {fillClaims(name)}
                {note && <small>{fillClaims(note)}</small>}
              </th>
              {shares.map(({ claim, part, all, tone }, index) => {
                const data = getClaimData(claim, part, all);
                return (
                  <td key={claim} role="cell" data-head={heads[index + 1]}>
                    <p>
                      <b>{data[part]}</b> of {data[all]}
                    </p>
                    <Units
                      parts={[
                        { count: data[part], tone },
                        { count: data[all] - data[part], tone: "off" },
                      ]}
                    />
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
      <UnitKey items={Object.entries(tones).map(([tone, label]) => ({ tone: tone as Tone, label }))} />
    </figure>
  );
}
