import scorecardJson from "@/content/scorecard.json";
import type { Tone } from "@/components/charts/Units";
import { countScorecard } from "./scorecard-counts.mjs";

export type Grade = "right" | "half" | "wrong" | "no-data" | "too-vague";

export interface Evidence {
  source: string;
  /** May hold Markdown links, like `otherSide`. */
  text: string;
  url: string;
  /** Whether the source sells to sales teams. */
  seller: "yes" | "no" | "indirect";
}

export interface Prediction {
  id: string;
  claim: string;
  topic: string;
  bold: boolean;
  grade: Grade;
  gradeLabel: string;
  confidence: "High" | "Medium" | "Low" | null;
  why: string;
  test: { right: string; half: string; wrong: string } | null;
  evidence: Evidence[];
  otherSide: string | null;
  firstRound: string;
  secondRound: string;
  changed: boolean;
  published: string;
  originalUrl: string;
  pageEditedLater: boolean;
}

type Tally = Record<Grade, number>;

export interface Scorecard {
  topics: string[];
  totals: Tally & { predictions: number; pages: number };
  bold: Tally & { predictions: number };
  safe: Tally & { predictions: number };
  rounds: { same: number; different: number; changed: number; first: Tally; second: Tally };
  predictions: Prediction[];
}

const scorecard = scorecardJson as Scorecard;

export const scorecardCounts = countScorecard(scorecardJson);

/** The grades in their order, with the name each has on the page. */
export const GRADES: { grade: Grade; name: string }[] = [
  { grade: "right", name: "Right" },
  { grade: "half", name: "Half right" },
  { grade: "wrong", name: "Wrong" },
  { grade: "no-data", name: "Can't tell" },
  { grade: "too-vague", name: "Too vague" },
];

/** Mint is right, the color of the text is wrong, and a row without a grade is an empty square. */
export const GRADE_TONES: Record<Grade, Tone> = { right: "pass", half: "half", wrong: "wrong", "no-data": "none", "too-vague": "none" };

export function getScorecard(): Scorecard {
  return scorecard;
}

export function getPrediction(id: string): Prediction {
  const prediction = scorecard.predictions.find((candidate) => candidate.id === id);
  if (!prediction) throw new Error(`Unknown prediction "${id}" (content/scorecard.json)`);
  return prediction;
}
