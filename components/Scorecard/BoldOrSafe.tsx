import { UnitKey, Units, type Tone } from "@/components/charts/Units";
import { getScorecard } from "@/lib/scorecard";
import "./scorecard.css";

const COLUMNS: { name: string; tone: Tone; grades: ("right" | "half" | "wrong" | "no-data" | "too-vague")[] }[] = [
  { name: "Right", tone: "pass", grades: ["right"] },
  { name: "Half right", tone: "half", grades: ["half"] },
  { name: "Wrong", tone: "wrong", grades: ["wrong"] },
  { name: "No grade", tone: "none", grades: ["no-data", "too-vague"] },
];

/** What the squares of the scorecard mean. */
export function GradeKey() {
  return <UnitKey items={COLUMNS.map(({ name, tone }) => ({ tone, label: name.toLowerCase() }))} />;
}

/** The grades of the bold predictions over those of the safe ones. One square is one prediction. */
export function BoldOrSafe() {
  const { bold, safe } = getScorecard();
  const rows = [
    { name: "Bold", group: bold },
    { name: "Safe", group: safe },
  ];
  return (
    <figure className="case-figure">
      <table role="table" className="case-table case-shares sc-grades">
        <thead role="rowgroup">
          <tr role="row">
            <td role="cell" />
            {COLUMNS.map(({ name }) => (
              <th key={name} role="columnheader" scope="col">
                {name}
              </th>
            ))}
          </tr>
        </thead>
        <tbody role="rowgroup">
          {rows.map(({ name, group }) => (
            <tr key={name} role="row">
              <th role="rowheader" scope="row">
                {name}
                <small>{group.predictions} predictions</small>
              </th>
              {COLUMNS.map(({ name: column, tone, grades }) => {
                const count = grades.reduce((sum, grade) => sum + group[grade], 0);
                return (
                  <td key={column} role="cell" data-head={column}>
                    <p>
                      <b>{count}</b>
                    </p>
                    <Units parts={[{ count, tone }]} />
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
      <GradeKey />
    </figure>
  );
}
