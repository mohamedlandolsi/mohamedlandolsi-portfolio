import { getScorecard, GRADES } from "@/lib/scorecard";
import { PredictionList } from "./PredictionList";
import { PredictionRow } from "./PredictionRow";
import "./scorecard.css";

/** So many rows stand there at "5 minutes". The others wait for a button, a filter, or "Everything". */
const FIRST = 10;

/** All predictions with search and filters, each as a row that opens. */
export function Predictions() {
  const { predictions, topics } = getScorecard();
  return (
    <PredictionList
      rows={predictions.map(({ id, grade, bold, topic }) => ({ id, grade, bold, topic }))}
      grades={GRADES.map(({ grade, name }) => ({ value: grade, label: name }))}
      topics={topics}
      first={FIRST}
    >
      <ul className="sc-rows">
        {predictions.map((prediction, index) => (
          <li key={prediction.id} data-more={index >= FIRST ? "" : undefined}>
            <PredictionRow prediction={prediction} />
          </li>
        ))}
      </ul>
    </PredictionList>
  );
}
