// Reduces a public n8n export to what a drawing of it needs: the name, type, stage and place of every
// node, and the links between them. Parameters, prompts and credentials never get into this repository.
//
//   node scripts/extract-workflow.mjs personal-gtm-engine path/to/personal_gtm_engine.json
//   node scripts/extract-workflow.mjs job-radar path/to/job-radar-v2.json
//
// Writes content/workflows/<project>.json. Run `npm run stills` afterwards: the pictures of the model are
// drawn from that file. Nodes keep their place on the n8n canvas, apart from the shifts listed below. They
// make room for the plates that the stages stand on.

import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const GITHUB = "https://github.com/mohamedlandolsi";

const WORKFLOWS = {
  "personal-gtm-engine": {
    source: `${GITHUB}/personal-gtm-engine/blob/main/workflows/personal_gtm_engine.json`,
    // The main path ends at `end`. `lit` is the node on the way that stands out. Then comes my review.
    end: "Append Outreach Queue",
    lit: "Draft Outreach",
    review: true,
    // The stages are the numbered notes on the canvas. These four nodes lie outside their note.
    outside: {
      "When Executed by Another Workflow": 1,
      "Fetch Seen Profiles": 2,
      "Partner Directories Source": 2,
      "Fetch Outreach Blocks": 7,
    },
    // By stage number or by node name, in canvas pixels. A node's own shift replaces that of its stage.
    shifts: {
      5: [0, 30],
      8: [0, 110],
      "When Executed by Another Workflow": [912, 16],
      "Only Profile Rows": [0, 44],
      "Remember Profiles": [0, 44],
    },
  },
  "job-radar": {
    source: `${GITHUB}/job-radar/blob/main/n8n/workflows/job-radar-v2.json`,
    end: "Finish Run",
    lit: "LLM Router",
    review: false,
    // This canvas has no notes, so its nodes are grouped here by what they do. Every node that is not
    // listed is part of a source. "Merge New" is one of those: it stands between the sources it joins.
    stages: [
      { title: "Start", nodes: ["When clicking ‘Execute workflow’", "Schedule Trigger", "Should Run", "Go?", "Start Run"] },
      { title: "Sources" },
      { title: "Merge", nodes: ["Merge", "Merge Forums", "Merge Final", "Merge All"] },
      { title: "Rules", nodes: ["Normalize", "Gate A", "Ingest", "Rejoin", "Detail Fetch", "Gate B", "Rank & Slice"] },
      { title: "LLM check", nodes: ["Build Prompts", "LLM Router", "Gate & Score", "Run Stats", "Build Writes", "Record Postings", "Finish Run"] },
    ],
    shifts: { 1: [-130, 0], 3: [300, 0], 4: [370, 0], 5: [370, -190] },
  },
};

const NODE = 96;
const [project, file] = process.argv.slice(2);
const plan = WORKFLOWS[project];
if (!plan || !file) {
  console.error(`Usage: node scripts/extract-workflow.mjs <${Object.keys(WORKFLOWS).join(" | ")}> <export.json>`);
  process.exit(1);
}
const workflow = JSON.parse(readFileSync(file, "utf8"));
const isNote = (node) => node.type.endsWith(".stickyNote");
const missing = (names) => names.filter((name) => !workflow.nodes.some((node) => node.name === name));
const unknown = missing([plan.end, plan.lit, ...Object.keys(plan.outside ?? {}), ...Object.keys(plan.shifts).filter((key) => !/^\d+$/.test(key)), ...(plan.stages ?? []).flatMap((stage) => stage.nodes ?? [])]);
if (unknown.length) throw new Error(`Not in the export any more, so change the plan above: ${unknown.join(", ")}`);

/** The numbered notes of a canvas, "## 3 · Gate, score, dedupe", with the area they cover. */
const notes = workflow.nodes.filter(isNote).flatMap((note) => {
  const [, id, title] = note.parameters.content.match(/^##\s*(\d+)\s+\S\s+(.+)$/m) ?? [];
  if (!id) return [];
  const [x, y] = note.position;
  return { id: Number(id), title: title.trim(), x, y, width: Number(note.parameters.width ?? 240), height: Number(note.parameters.height ?? 160) };
});
const stages = plan.stages ? plan.stages.map(({ title }, index) => ({ id: index + 1, title })) : notes.map(({ id, title }) => ({ id, title })).sort((a, b) => a.id - b.id);

function stageOf(name, x, y) {
  if (plan.stages) {
    const listed = plan.stages.findIndex((stage) => stage.nodes?.includes(name));
    return (listed < 0 ? plan.stages.findIndex((stage) => !stage.nodes) : listed) + 1;
  }
  const [cx, cy] = [x + NODE / 2, y + NODE / 2];
  const note = notes.find((note) => cx >= note.x && cx <= note.x + note.width && cy >= note.y && cy <= note.y + note.height);
  return note?.id ?? plan.outside[name];
}

const nodes = workflow.nodes
  .filter((node) => !isNote(node))
  .map(({ name, type, position: [x, y] }) => {
    const stage = stageOf(name, x, y);
    if (!stage) throw new Error(`"${name}" lies outside every stage. Add it to the plan above`);
    const [dx, dy] = plan.shifts[name] ?? plan.shifts[stage] ?? [0, 0];
    return { name, type: type.split(".").pop(), stage, x: x + dx, y: y + dy };
  });

const indexOf = new Map(nodes.map((node, index) => [node.name, index]));
const links = Object.entries(workflow.connections).flatMap(([from, kinds]) =>
  Object.values(kinds).flatMap((outputs) => outputs.flatMap((targets) => (targets ?? []).map((target) => [indexOf.get(from), indexOf.get(target.node)]))),
);

/** Moves the rows of a canvas down until no plate touches the row behind it. A row is where notes start at the same height. */
function spread() {
  const EDGE = 112;
  const LIP = 150;
  const GAP = 95;
  const plates = notes.map((note) => {
    const own = nodes.filter((node) => node.stage === note.id);
    const xs = own.map((node) => node.x + NODE / 2);
    const ys = own.map((node) => node.y + NODE / 2);
    return { own, row: note.y, x0: Math.min(...xs) - EDGE, x1: Math.max(...xs) + EDGE, y0: Math.min(...ys) - EDGE, y1: Math.max(...ys) + EDGE + LIP };
  });
  const behind = [];
  for (const row of [...new Set(plates.map((plate) => plate.row))].sort((a, b) => a - b)) {
    const front = plates.filter((plate) => plate.row === row);
    const down = Math.max(0, ...front.flatMap((plate) => behind.filter((other) => other.x0 < plate.x1 && other.x1 > plate.x0).map((other) => other.y1 + GAP - plate.y0)));
    for (const plate of front) {
      for (const node of plate.own) node.y += down;
      plate.y1 += down;
    }
    behind.push(...front);
  }
}
if (notes.length) spread();

const list = (items) => `[\n${items.map((item) => `    ${JSON.stringify(item)}`).join(",\n")}\n  ]`;
const target = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "content", "workflows", `${project}.json`);
writeFileSync(
  target,
  `{
  "source": ${JSON.stringify(plan.source)},
  "end": ${JSON.stringify(plan.end)},
  "lit": ${JSON.stringify(plan.lit)},
  "review": ${plan.review},
  "stages": ${list(stages)},
  "nodes": ${list(nodes)},
  "links": ${JSON.stringify(links)}
}
`,
);
console.log(`Wrote content/workflows/${project}.json: ${nodes.length} nodes, ${links.length} links`);
for (const { id, title } of stages) console.log(`  ${id} ${title}: ${nodes.filter((node) => node.stage === id).map((node) => node.name).join(", ")}`);
