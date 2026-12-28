import { createHash } from "node:crypto";
import { getClaim, getClaimData, getClaimNumber, getSieve } from "@/lib/content";
import { countWord, formatDate, upperFirst } from "@/lib/format";
import { getScorecard } from "@/lib/scorecard";
import type { CityData, NodeShape } from "@/lib/three/types";
import { getWorkflow } from "@/lib/workflows";
import type { Figure, FigureLabel } from "./types";

// Every 3D model of the site: the data it is built from, its labels and its description. All facts come
// from content/. After a change here or there, run `npm run stills`: the build stops when a still
// picture shows other data than this file.

/** The models that stand side by side on the home page have the same size there. */
const PAIR = [480, 289] as const;

/** One real run of the engine: every cube is a company, every plate a rule, in the order the rules run. */
function sieve(): Figure {
  const { date, input, rejected, order, passed } = getSieve("personal-gtm-engine");
  const levels = order.rules.flatMap((key) => rejected.filter(({ short }) => short === key).map(({ count, reason }) => ({ key, count, reason })));
  return {
    spec: { kind: "sieve", data: { levels: levels.map(({ key, count }) => ({ key, count })), passed: passed.value } },
    alt: `${upperFirst(countWord(levels.length))} stacked plates, one per rule. ${input.value} cubes fall through a hole in each plate. ${levels
      .map(({ count, reason }) => `${count} stay on the plate "${reason}"`)
      .join(", ")}. ${passed.value} reach the last plate, above an amber ring that stands for my review.`,
    // The date stays on one line.
    note: `One cube per company. One real run, ${formatDate(date).replaceAll(" ", "\u00a0")}.`,
    labels: [
      { at: "input", place: "column", value: String(input.value), text: input.label, big: true },
      ...levels.map(({ key, count }): FigureLabel => ({ at: key, place: "column", value: String(count), text: `rejected: ${key}` })),
      { at: "passed", place: "column", value: String(passed.value), text: passed.label, big: true, tone: "pass" },
      { at: "review", place: "column", value: "My review", text: "before anything is sent", tone: "human" },
    ],
    sizes: { wide: [480, 587], narrow: [320, 476] },
  };
}

/** What a node does, by its n8n type. Everything else runs code or a request. */
const SHAPES: Record<string, NodeShape> = {
  googleSheets: "store",
  postgres: "store",
  dataTable: "store",
  switch: "branch",
  filter: "branch",
  merge: "branch",
  if: "branch",
  splitOut: "branch",
  manualTrigger: "trigger",
  executeWorkflowTrigger: "trigger",
  scheduleTrigger: "trigger",
};

/** A real n8n workflow: every node stands where it stands on the canvas, on the plate of its stage. */
function workflow(slug: string, alt: (stages: string) => string, size: number): Figure {
  const { end, review, stages, nodes, links } = getWorkflow(slug);
  const indexOf = (name: string) => nodes.findIndex((node) => node.name === name);
  const data: CityData = {
    nodes: nodes.map(({ x, y, stage, type }) => ({ x, y, stage, shape: SHAPES[type] ?? "code" })),
    links,
    end: indexOf(end),
    review,
  };
  return {
    spec: { kind: "city", data },
    alt: alt(stages.map(({ title }) => title).join(", ")),
    note: "One solid per node of the real n8n workflow. Green is the main path.",
    labels: [
      ...stages.map(({ id, title }): FigureLabel => ({ at: `stage${id}`, place: "plate", size, value: String(id), text: title })),
      ...(review ? [{ at: "review", place: "above", value: "My review", tone: "human" } satisfies FigureLabel] : []),
    ],
    names: "Stages",
    sizes: { wide: [1240, 640], narrow: [350, 226] },
  };
}

/** The Job Radar, from the sources on the rim to the matches in the middle. Only the matches are counted over all runs. */
function radar(): Figure {
  const sources = getClaimNumber("J10");
  const toModel = getClaimNumber("J12");
  const { smallest } = getClaimData("J17", "smallest");
  const { matches, runs } = getClaimData("J18", "matches", "runs");
  const postings = smallest.toLocaleString("en");
  return {
    spec: { kind: "radar", data: { sources, postings: smallest, toModel, matches } },
    alt: `A dish with ${sources} sources on the rim, ${postings} dots in the outer ring, one per posting in the smallest run, three gate walls, ${toModel} blocks behind the second gate for the postings of a run that reach the LLM at most, and in the middle the ${matches} matches of all ${runs} runs.`,
    note: "One dot per posting in one run. The middle holds the matches of all runs.",
    labels: [
      { at: "sources", place: "column", value: String(sources), text: "sources" },
      { at: "postings", place: "column", value: postings, text: "postings in the smallest run" },
      { at: "toModel", place: "column", value: String(toModel), text: "at most reach the LLM per run" },
      { at: "matches", place: "column", value: String(matches), text: `matches from all ${runs} runs`, tone: "pass", apart: true },
    ],
    sizes: { wide: PAIR, narrow: [320, 256] },
    slim: true,
  };
}

/** The Wavess platform in its three layers. */
function platform(): Figure {
  const { services, cores, databases } = getClaimData("W2", "services", "cores", "databases");
  const { providers } = getClaimData("W4", "providers");
  return {
    spec: { kind: "stack", data: null },
    alt: `The platform in three layers. On top, ${countWord(services)} services: Portal, Tropicc and Oceanss. In the middle, the shared core library with its four jobs: token verification, tenant resolution, access gating and LLM routing. Below, ${countWord(databases)} PostgreSQL database, a Redis queue with background workers, and a chain of ${countWord(providers)} LLM providers.`,
    note: "Shapes stand for parts, not for amounts.",
    labels: [
      ...["Portal", "Tropicc", "Oceanss"].map((text, index): FigureLabel => ({ at: `service${index + 1}`, place: "plate", size: 1, text })),
      { at: "topRow", place: "column", value: String(services), text: "services" },
      { at: "coreRow", place: "column", value: String(cores), text: "shared core library: tokens, tenants, access, LLM routing" },
      { at: "baseRow", place: "column", text: `${upperFirst(countWord(databases))} database, a job queue and ${providers} LLM providers` },
    ],
    names: "Services",
    sizes: { wide: PAIR, narrow: [320, 222] },
    slim: true,
  };
}

/** One live run of the Signal Machine: every card is a job post, stacked by what happened to it. */
function signals(): Figure {
  const dropped = getClaimData("S2", "norole", "duplicate", "excluded");
  const { tier2, tier3, suppressed } = getClaimData("S5", "tier2", "tier3", "suppressed");
  const { person, routed } = getClaimData("S3", "person", "routed");
  return {
    spec: { kind: "cards", data: { dropped: [dropped.norole, dropped.duplicate, dropped.excluded], routed: [suppressed, tier3, tier2], person } },
    alt: `${getClaim("S1").value} cards on two plates. On the left, ${getClaim("S2").value} posts that free checks dropped: ${dropped.norole} with no matching role, ${dropped.duplicate} duplicates and ${dropped.excluded} excluded. On the right, ${routed} that were routed: ${tier2} tier 2, ${tier3} tier 3, ${suppressed} suppressed, and ${person} tier 1 in an amber ring, because they go to a person.`,
    note: "One card per job post in one live run.",
    labels: [
      { at: "dropped", place: "column", value: getClaim("S2").value, text: "dropped by free checks" },
      { at: "routed", place: "column", value: String(routed), text: "routed" },
      { at: "person", place: "column", value: String(person), text: "of these, to a person", tone: "human" },
    ],
    sizes: { wide: PAIR, narrow: [320, 186] },
    slim: true,
  };
}

/** The pharmacy leads: one pin per lead, as tall as its tier. */
function leads(): Figure {
  const { A, B, C } = getClaimData("P5", "A", "B", "C");
  return {
    spec: { kind: "pins", data: { tiers: [{ key: "A", count: A }, { key: "B", count: B }, { key: "C", count: C }] } },
    alt: `${getClaim("P3").value} pins, one per lead, as tall as their tier: ${A} tier A, ${B} tier B, ${C} tier C. It is not a map.`,
    note: "One pin per lead, as tall as its tier. Not a map.",
    labels: [
      { at: "A", place: "column", value: String(A), text: "tier A", tone: "pass" },
      { at: "B", place: "column", value: String(B), text: "tier B" },
      { at: "C", place: "column", value: String(C), text: "tier C" },
    ],
    sizes: { wide: PAIR, narrow: [320, 186] },
    slim: true,
  };
}

/** The prediction scorecard: every card is a prediction, stacked by its grade. */
function grades(): Figure {
  const { right, half, wrong, none } = getClaimData("C2", "right", "half", "wrong", "none");
  const changed = getScorecard().predictions.filter((row) => row.changed);
  const changedTo = (name: string) => changed.filter(({ grade }) => grade === name).length;
  const stacks = [
    { grade: "right" as const, count: right, changed: changedTo("right") },
    { grade: "half" as const, count: half, changed: changedTo("half") },
    { grade: "wrong" as const, count: wrong, changed: changedTo("wrong") },
    { grade: "none" as const, count: none, changed: changedTo("no-data") + changedTo("too-vague") },
  ];
  const three = countWord(changed.length);
  return {
    spec: { kind: "grades", data: { stacks } },
    alt: `${getClaim("C1").value} cards in ${countWord(stacks.length)} stacks. ${right} predictions were right, ${half} half right and ${wrong} wrong. ${none} have no grade. ${upperFirst(three)} cards have an amber edge: their grade changed after the second round.`,
    note: `One card per prediction. The ${three} cards with an amber edge are the grades I changed after the second round.`,
    short: "One card per prediction.",
    labels: [
      { at: "right", place: "column", value: String(right), mark: "pass", text: "right" },
      { at: "half", place: "column", value: String(half), mark: "half", text: "half right" },
      { at: "wrong", place: "column", value: String(wrong), mark: "wrong", text: "wrong" },
      { at: "none", place: "column", value: String(none), mark: "none", text: "no grade" },
    ],
    sizes: { wide: PAIR, narrow: [320, 200] },
    slim: true,
  };
}

const figures = {
  sieve,
  "engine-map": () =>
    workflow(
      "personal-gtm-engine",
      (stages) =>
        `The engine's real n8n workflow in three dimensions. Every node stands on the plate of its stage: ${stages}. The main path is lit and ends at an amber ring: my review.`,
      1.02,
    ),
  "radar-map": () =>
    workflow(
      "job-radar",
      () => "The Job Radar workflow in three dimensions: the job sources fan into one stream, pass two gates and reach the LLM.",
      0.96,
    ),
  radar,
  platform,
  signals,
  leads,
  grades,
} satisfies Record<string, () => Figure>;

export type FigureName = keyof typeof figures;
export const figureNames = Object.keys(figures) as FigureName[];

export function getFigure(name: FigureName): Figure {
  return figures[name]();
}

/** Changes with everything a still picture shows, so an old picture can be told from a current one. */
export function figureKey({ spec, labels, sizes, slim }: Figure): string {
  return createHash("sha256").update(JSON.stringify([spec, labels, sizes, slim])).digest("hex").slice(0, 12);
}
