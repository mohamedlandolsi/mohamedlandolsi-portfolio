// The numbers of the prediction scorecard, read from content/scorecard.json. Plain JavaScript, because the site
// (lib/scorecard.ts) and the content check (scripts/check-content.mjs) both use it.

/** The key of every grade in content/scorecard.json, and its name inside a number like "boldwrong". */
const GRADES = { right: "right", half: "half", wrong: "wrong", "no-data": "nodata", "too-vague": "toovague" };

/**
 * Every number the page shows, by name. The totals are the ones the file states. What it does not state is counted from its rows.
 * @param {any} scorecard
 * @returns {Record<string, number>}
 */
export function countScorecard({ totals, bold, safe, rounds, proof, predictions }) {
  const count = (test) => predictions.filter(test).length;
  const graded = predictions.filter(({ grade }) => grade !== "no-data" && grade !== "too-vague");
  const perPage = Object.values(Object.groupBy(graded, ({ originalUrl }) => originalUrl)).map((rows) => rows.length);
  const edited = new Set(predictions.filter(({ pageEditedLater }) => pageEditedLater).map(({ originalUrl }) => originalUrl));
  const group = (name, part) => ({
    [name]: part.predictions,
    [`${name}right`]: part.right,
    [`${name}half`]: part.half,
    [`${name}wrong`]: part.wrong,
    [`${name}none`]: part["no-data"] + part["too-vague"],
  });
  return {
    predictions: totals.predictions,
    pages: totals.pages,
    ...Object.fromEntries(Object.entries(GRADES).map(([grade, name]) => [name, totals[grade]])),
    graded: totals.right + totals.half + totals.wrong,
    none: totals["no-data"] + totals["too-vague"],
    ...group("bold", bold),
    ...group("safe", safe),
    boldwrongsecond: count((row) => row.bold && row.secondRound === "Wrong"),
    safewrongsecond: count((row) => !row.bold && row.secondRound === "Wrong"),
    same: rounds.same,
    different: rounds.different,
    changed: rounds.changed,
    kept: rounds.different - rounds.changed,
    agreement: Math.round((rounds.same / totals.predictions) * 100),
    pieces: proof.pieces,
    sellers: proof.fromSellers,
    // Of the graded ones only: a row without a grade can state a confidence too.
    low: graded.filter(({ confidence }) => confidence === "Low").length,
    high: graded.filter(({ confidence }) => confidence === "High").length,
    perpage: Math.max(...perPage),
    edited: edited.size,
  };
}

/** What the file states and its rows do not: one line for each difference. */
export function checkScorecard({ totals, bold, safe, rounds, proof, topics, predictions }) {
  const wrong = [];
  const same = (what, stated, counted) => {
    if (stated !== counted) wrong.push(`${what} is ${stated}, but its rows give ${counted}`);
  };
  const compare = (name, part, rows) => {
    same(`${name}.predictions`, part.predictions, rows.length);
    for (const grade of Object.keys(GRADES)) same(`${name}.${grade}`, part[grade], rows.filter((row) => row.grade === grade).length);
  };
  compare("totals", totals, predictions);
  compare("bold", bold, predictions.filter((row) => row.bold));
  compare("safe", safe, predictions.filter((row) => !row.bold));
  same("totals.pages", totals.pages, new Set(predictions.map(({ originalUrl }) => originalUrl)).size);
  same("rounds.same", rounds.same, predictions.filter((row) => row.firstRound === row.secondRound).length);
  same("rounds.different", rounds.different, predictions.filter((row) => row.firstRound !== row.secondRound).length);
  same("rounds.changed", rounds.changed, predictions.filter((row) => row.changed).length);
  const proofs = predictions.flatMap(({ evidence }) => evidence);
  same("proof.pieces", proof.pieces, proofs.length);
  same("proof.fromSellers", proof.fromSellers, proofs.filter(({ seller }) => seller === "yes").length);
  same("number of different ids", new Set(predictions.map(({ id }) => id)).size, predictions.length);
  for (const { id, topic } of predictions) if (!topics.includes(topic)) wrong.push(`${id} has the topic "${topic}", which is not in the list of topics`);
  return wrong;
}

const TOKEN = /\{scorecard\.(\w+)\}/g;

/**
 * A claim whose numbers stand in the scorecard: "{scorecard.right}" becomes 9, in its text and in its data.
 * @template {{ value: string, label: string, inline: string, data?: Record<string, any> }} C
 * @param {C} claim
 * @param {Record<string, number>} counts
 * @returns {C}
 */
export function fillScorecard(claim, counts) {
  const fill = (text) =>
    text.replace(TOKEN, (token, name) => {
      if (counts[name] === undefined) throw new Error(`${token} is not a number of the scorecard (lib/scorecard-counts.mjs)`);
      return String(counts[name]);
    });
  const data = claim.data && Object.fromEntries(Object.entries(claim.data).map(([name, value]) => [name, typeof value === "string" ? Number(fill(value)) : value]));
  return { ...claim, value: fill(claim.value), label: fill(claim.label), inline: fill(claim.inline), ...(data && { data }) };
}
