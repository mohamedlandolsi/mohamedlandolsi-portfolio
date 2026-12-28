import { UnitKey, UnitRows } from "@/components/charts/Units";
import { Rows } from "@/components/mdx/Rows";
import { getPrediction, getScorecard, GRADES } from "@/lib/scorecard";

/** How the two rounds compare. One square is one prediction. */
export function Rounds() {
  const { same, different, changed } = getScorecard().rounds;
  return (
    <figure className="case-figure">
      <UnitRows
        rows={[
          { count: same, label: "same grade in both rounds" },
          { count: different - changed, label: "different, and the first grade stayed" },
          { count: changed, label: "different, and I changed the grade", tone: "human" },
        ]}
      />
      <UnitKey
        items={[
          { tone: "off", label: "the first grade stayed" },
          { tone: "human", label: "I changed the grade" },
        ]}
      />
    </figure>
  );
}

/** The grades I changed after the second round. First and final grade come from the data. */
export function Changes({ rows }: { rows: { id: string; name: string; why: string }[] }) {
  const changed = getScorecard().predictions.filter((row) => row.changed).map(({ id }) => id);
  if (changed.toSorted().join() !== rows.map(({ id }) => id).toSorted().join()) {
    throw new Error(`The table of changed grades must name ${changed.join(", ")} (content/scorecard.json)`);
  }
  return (
    <Rows
      heads={["Prediction", "First", "Final", "Why"]}
      rows={rows.map(({ id, name, why }) => {
        const { firstRound, gradeLabel } = getPrediction(id);
        return [name, firstRound, gradeLabel, why];
      })}
      room="end"
    />
  );
}

/** Every grade in both rounds and at the end. */
export function RoundTotals() {
  const { rounds, totals } = getScorecard();
  const cells = (tally: typeof rounds.first) => GRADES.map(({ grade }) => String(tally[grade]));
  return (
    <Rows
      heads={["", ...GRADES.map(({ name }) => name)]}
      rows={[
        ["First round", ...cells(rounds.first)],
        ["Second round", ...cells(rounds.second)],
        ["Final", ...cells(totals)],
      ]}
      room="same"
    />
  );
}
