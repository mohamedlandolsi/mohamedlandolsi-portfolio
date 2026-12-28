// Content guard. Run with: npm run check:content
// Fails when content/, app/ or components/ break a rule from the content-guard skill:
//   1. an em dash or en dash anywhere
//   2. a claim ID that is not in content/claims.json, also inside a text ("{G1} companies in"), or a name
//      ("{G68.sends}") that its data does not have
//   3. a <Decision id> that is not in content/decisions.json
//   4. sieve counts that do not add up, or an order of its rules that its claim does not state
//   5. a banned word, an exclamation mark in copy, or an emoji
//   6. a published case study that still contains TODO
//   7. a project metric whose value differs from its claim (claims.json is the ledger)
//   8. a home page principle or superseded decision that points at a missing decision
//   9. a screenshot that is missing from public/screenshots/, has no alt or caption, or is used
//      in MDX without an entry in content/projects.json
//  10. a case study date (published, updated) that is not written as 2026-10-08
//  11. a number in the data of a claim that its own text does not state
//  12. a workflow in content/workflows/ that does not fit together, or that holds more than names,
//      types and places
//  13. a number of the home page that its claim does not hold, a label with a number that the claim
//      does not state, or a number without a claim on the first screen of a case study
//  14. a rendered picture or clip (components/Film/) that is missing or was drawn from other facts than
//      content/ holds now
//  15. totals of the prediction scorecard that its rows do not give

import { existsSync, readFileSync, readdirSync } from "node:fs";
import { extname, join, relative } from "node:path";
import { checkScorecard, countScorecard, fillScorecard } from "../lib/scorecard-counts.mjs";
import { dataKey, films, RECORD } from "./film/films.mjs";

const root = process.cwd();
const SCAN_DIRS = ["content", "app", "components"];
const TEXT_EXTENSIONS = new Set([".ts", ".tsx", ".js", ".jsx", ".mjs", ".css", ".json", ".md", ".mdx"]);

const DASHES = /[–—]/;
const EMOJI = /\p{Extended_Pictographic}/u;
const BANNED = [
  ["passionate", /\bpassionate(ly)?\b/i],
  ["seamless", /\bseamless(ly)?\b/i],
  ["cutting-edge", /\bcutting[- ]edge\b/i],
  ["leverage", /\bleverag(e|es|ed|ing)\b/i],
  ["unlock", /\bunlock(s|ed|ing)?\b/i],
  ["empower", /\bempower(s|ed|ing|ment)?\b/i],
  ["journey", /\bjourneys?\b/i],
  ["innovative", /\binnovative\b/i],
  ["synergy", /\bsynerg(y|ies)\b/i],
  ["world-class", /\bworld[- ]class\b/i],
  ["Hi, I'm", /\bHi, I['’]m\b/i],
  ["I'm a ... who loves ...", /\bI['’]m an? [^.]{0,80}? who loves\b/i],
];
/** Words that are not my copy. In the scorecard, "the buyer's journey" is what two of the predictions are about. */
const ALLOWED = { "content/scorecard.json": ["journey"] };

const errors = [];
const fail = (file, message) => errors.push(`${file}: ${message}`);

function walk(dir) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return walk(path);
    return TEXT_EXTENSIONS.has(extname(entry.name)) ? [path] : [];
  });
}

const readJson = (path) => JSON.parse(readFileSync(join(root, path), "utf8"));

const scorecard = readJson("content/scorecard.json");
const claims = readJson("content/claims.json").map((claim) => fillScorecard(claim, countScorecard(scorecard)));
const decisions = readJson("content/decisions.json");
const projects = readJson("content/projects.json");
const profile = readJson("content/profile.json");
const claimIds = new Set(claims.map((claim) => claim.id));
const decisionIds = new Set(decisions.map((decision) => decision.id));

const files = SCAN_DIRS.flatMap((dir) => walk(join(root, dir)));

/** Prose of an MDX file: no frontmatter, no comments, no JSX tags, no inline code. */
function mdxProse(text) {
  return text
    .replace(/^---\n[\s\S]*?\n---\n/, "")
    .replace(/\{\/\*[\s\S]*?\*\/\}/g, "")
    .replace(/<[^>]+>/g, "")
    .replace(/`[^`]*`/g, "");
}

/** All string values in a parsed JSON document. */
function jsonStrings(value) {
  if (typeof value === "string") return [value];
  if (Array.isArray(value)) return value.flatMap(jsonStrings);
  if (value && typeof value === "object") return Object.values(value).flatMap(jsonStrings);
  return [];
}

for (const path of files) {
  const file = relative(root, path).replaceAll("\\", "/");
  const ext = extname(path);
  const text = readFileSync(path, "utf8").replaceAll("\r\n", "\n");
  const lines = text.split("\n");

  // 1. Dashes
  lines.forEach((line, index) => {
    if (DASHES.test(line)) fail(`${file}:${index + 1}`, "contains an em dash or en dash. Use a comma, colon, period, parentheses or the word \"to\".");
  });

  // 2. Claim IDs
  const usedClaims = [
    ...[...text.matchAll(/\bclaim=["']([^"']+)["']/g)].map((match) => match[1]),
    ...[...text.matchAll(/\bclaims=["']([^"']+)["']/g)].flatMap((match) => match[1].split(",")),
    ...[...text.matchAll(/"claim"\s*:\s*"([^"]+)"/g)].map((match) => match[1]),
    ...[...text.matchAll(/\bclaim:\s*["']([^"']+)["']/g)].map((match) => match[1]),
    ...[...text.matchAll(/"claims"\s*:\s*\[([^\]]*)\]/g)].flatMap((match) =>
      [...match[1].matchAll(/"([^"]+)"/g)].map((inner) => inner[1]),
    ),
  ].map((id) => id.trim());
  // In the scorecard, "claim" is what somebody predicted.
  for (const id of file === "content/scorecard.json" ? [] : usedClaims) {
    if (!claimIds.has(id)) fail(file, `claim "${id}" is not in content/claims.json`);
  }
  if (ext === ".mdx" || ext === ".json") {
    for (const [token, id, name] of text.matchAll(/\{([A-Z]+\d+)(?:\.(\w+))?\}/g)) {
      const claim = claims.find((candidate) => candidate.id === id);
      if (!claim) fail(file, `${token} names a claim that is not in content/claims.json`);
      else if (name && claim.data?.[name] === undefined) fail(file, `${token} names "${name}", which the data of claim ${id} does not have`);
    }
  }

  // 3. Decision IDs in MDX
  if (ext === ".mdx") {
    for (const match of text.matchAll(/<Decision\s+id=["']([^"']+)["']/g)) {
      if (!decisionIds.has(match[1])) fail(file, `decision "${match[1]}" is not in content/decisions.json`);
    }
  }

  // 5. Banned words, exclamation marks, emoji
  const inContent = file.startsWith("content/");
  const isCopySource = inContent || [".tsx", ".jsx", ".mdx"].includes(ext);
  if (isCopySource) {
    lines.forEach((line, index) => {
      for (const [word, pattern] of BANNED) {
        if (pattern.test(line) && !ALLOWED[file]?.includes(word)) fail(`${file}:${index + 1}`, `banned word or pattern: ${word}`);
      }
      if (EMOJI.test(line)) fail(`${file}:${index + 1}`, "contains an emoji");
    });
  }
  if (inContent && ext === ".json") {
    for (const value of jsonStrings(JSON.parse(text))) {
      if (value.includes("!")) fail(file, `exclamation mark in copy: "${value.slice(0, 60)}"`);
    }
  }
  if (ext === ".mdx") {
    mdxProse(text).split("\n").forEach((line) => {
      if (/!(?!\[)/.test(line)) fail(file, `exclamation mark in copy: "${line.trim().slice(0, 60)}"`);
    });
  }
  if (ext === ".tsx" || ext === ".jsx") {
    lines.forEach((line, index) => {
      if (/>[^<>{}=]*![^<>{}=]*</.test(line)) fail(`${file}:${index + 1}`, "exclamation mark in JSX text");
    });
  }

  // 9. Screenshots used in MDX must be listed in content/projects.json
  if (ext === ".mdx") {
    for (const [, slug, ids] of text.matchAll(/<(?:Screenshot|Gallery)\s+project=["']([^"']+)["']\s+ids?=["']([^"']+)["']/g)) {
      const listed = new Set(projects.find((project) => project.slug === slug)?.screenshots?.map((shot) => shot.id));
      for (const id of ids.split(",")) {
        if (!listed.has(id)) fail(file, `screenshot "${id}" of "${slug}" is not in content/projects.json`);
      }
    }
  }

  // 6. Published case studies must not contain TODO
  if (file.startsWith("content/case-studies/") && ext === ".mdx") {
    const frontmatter = text.match(/^---\n([\s\S]*?)\n---\n/)?.[1] ?? "";
    // 10. Dates
    for (const key of ["published", "updated"]) {
      const value = frontmatter.match(new RegExp(`^${key}:\\s*(.*)$`, "m"))?.[1]?.trim();
      if (value && !/^\d{4}-\d{2}-\d{2}$/.test(value)) fail(file, `${key} must be an ISO date like 2026-10-08, found "${value}"`);
    }
    const status = frontmatter.match(/^status:\s*(\S+)/m)?.[1];
    if (!status) fail(file, "frontmatter has no status (draft or published)");
    if (status === "published" && text.includes("TODO")) fail(file, "is published but still contains TODO");
  }
}

// 4. Sieve counts, and 7. metric values against the ledger
for (const project of projects) {
  for (const metric of project.metrics ?? []) {
    const claim = claims.find((candidate) => candidate.id === metric.claim);
    if (claim && claim.value !== metric.value) {
      fail("content/projects.json", `${project.slug} metric ${metric.claim} shows "${metric.value}" but the claim says "${claim.value}"`);
    }
  }
  // 9. Screenshots: redacted PNG files under public/screenshots/, each with alt text and a caption
  const shotIds = new Set();
  for (const shot of project.screenshots ?? []) {
    if (shotIds.has(shot.id)) fail("content/projects.json", `${project.slug} lists screenshot "${shot.id}" twice`);
    shotIds.add(shot.id);
    if (!/^\/screenshots\/[\w/-]+\.png$/.test(shot.file ?? "")) {
      fail("content/projects.json", `${project.slug} screenshot "${shot.id}" must be a PNG under /screenshots/`);
    } else if (!existsSync(join(root, "public", shot.file))) {
      fail("content/projects.json", `${project.slug} screenshot "${shot.id}": public${shot.file} does not exist`);
    }
    if (!shot.alt?.trim() || !shot.caption?.trim()) fail("content/projects.json", `${project.slug} screenshot "${shot.id}" needs alt text and a caption`);
  }
  if (!project.sieve) continue;
  const { input, rejected, order, passed, claim } = project.sieve;
  const rejectedSum = rejected.reduce((sum, bin) => sum + bin.count, 0);
  if (rejectedSum + passed.value !== input.value) {
    fail("content/projects.json", `${project.slug} sieve does not add up: ${rejectedSum} rejected + ${passed.value} passed is not ${input.value}`);
  }
  const sieveClaim = claims.find((candidate) => candidate.id === claim);
  if (sieveClaim && sieveClaim.value !== String(rejectedSum)) {
    fail("content/projects.json", `${project.slug} sieve rejects ${rejectedSum} but claim ${claim} says "${sieveClaim.value}"`);
  }
  for (const bin of rejected) {
    if (!bin.rule) fail("content/projects.json", `${project.slug} sieve bin "${bin.reason}" has no rule`);
  }
  if (order.rules.toSorted().join() !== rejected.map((bin) => bin.short).toSorted().join()) {
    fail("content/projects.json", `${project.slug} sieve order must name every rule once, by its short name`);
  }
  const orderClaim = claims.find((candidate) => candidate.id === order.claim);
  if (orderClaim && !orderClaim.label.includes(order.rules.join(", "))) {
    fail("content/projects.json", `${project.slug} sieve order is not the one claim ${order.claim} states`);
  }
}

// 11. The data of a claim repeats numbers from its text, so a chart cannot say more than the claim
const NUMBER_WORDS = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine"];
const numbersIn = (text) => (text.match(/\d[\d,]*(\.\d+)?/g) ?? []).map((number) => Number(number.replaceAll(",", "")));
/** Every number in the text of a claim, also those written as words. */
function statedBy({ value, label, inline }) {
  const text = `${value} ${label} ${inline}`;
  const words = NUMBER_WORDS.flatMap((word, number) => (new RegExp(`\\b${word}\\b`, "i").test(text) ? [number] : []));
  return new Set([...numbersIn(text), ...words]);
}
for (const claim of claims) {
  const { id, data } = claim;
  if (!data) continue;
  const stated = statedBy(claim);
  for (const [name, number] of Object.entries(data)) {
    if (typeof number !== "number") fail("content/claims.json", `${id} has ${name} = ${JSON.stringify(number)} in its data. It must be a number, without quotes`);
    else if (!stated.has(number)) fail("content/claims.json", `${id} has ${name} = ${number} in its data, but its text does not state ${number}`);
  }
}

// 13. Numbers on the home page: the value comes from the claim, the label is written for the page
const homeNumbers = [
  ...projects.flatMap(({ slug, home }) => home.numbers.map((number) => ["content/projects.json", slug, number])),
  ...profile.principles.map(({ title, proof }) => ["content/profile.json", title, proof]),
];
for (const [file, where, { claim: id, data, of, label }] of homeNumbers) {
  const claim = claims.find((candidate) => candidate.id === id);
  if (!claim) continue; // reported by check 2
  if (data && claim.data?.[data] === undefined) fail(file, `${where} shows "${data}" of claim ${id}, which has no data by that name`);
  if (of && !claimIds.has(of)) fail(file, `claim "${of}" is not in content/claims.json`);
  const stated = statedBy(claim);
  for (const number of numbersIn(label)) {
    if (!stated.has(number)) fail(file, `${where} says ${number} in "${label}", but claim ${id} does not`);
  }
}

/** The numbers a cover types itself: not those of a claim ("{C1}"), and not a year. */
const typedNumbers = (text) => text.replace(/\{[A-Z]+\d+(\.\w+)?\}|\b20\d\d\b/g, "").match(/\b\d+/g) ?? [];
for (const { slug, cover } of projects) {
  if (cover?.text && typedNumbers(cover.text).length > 0) fail("content/projects.json", `${slug} has a number in the sentence of its cover, where no claim can stand behind it`);
  for (const { claim, text } of cover?.facts ?? []) {
    if (!claim && typedNumbers(text).length > 0) fail("content/projects.json", `${slug} says "${text}" on its first screen without a claim for the number`);
  }
}

// 15. The scorecard: its totals are counted once more from its rows
for (const problem of checkScorecard(scorecard)) fail("content/scorecard.json", problem);

// 12. Workflows: written by scripts/extract-workflow.mjs from the public exports
const only = (object, keys) => Object.keys(object).join() === keys.join();
for (const path of walk(join(root, "content", "workflows"))) {
  const file = relative(root, path).replaceAll("\\", "/");
  const workflow = JSON.parse(readFileSync(path, "utf8"));
  const { source, end, stages, nodes, links } = workflow;
  if (!only(workflow, ["source", "end", "review", "stages", "nodes", "links"]) || !nodes.every((node) => only(node, ["name", "type", "stage", "x", "y"]))) {
    fail(file, "holds other fields than scripts/extract-workflow.mjs writes. Nothing else from an export belongs here");
  }
  if (!source.startsWith(`${profile.links.github}/`)) fail(file, `source must be a file in one of my public repositories, found "${source}"`);
  if (!nodes.some((node) => node.name === end)) fail(file, `node "${end}" does not exist`);
  for (const { id, title } of stages) {
    if (!nodes.some((node) => node.stage === id)) fail(file, `stage ${id} (${title}) has no nodes`);
  }
  for (const node of nodes) {
    if (!stages.some((stage) => stage.id === node.stage)) fail(file, `node "${node.name}" is in stage ${node.stage}, which does not exist`);
  }
  for (const link of links) {
    if (link.length !== 2 || !link.every((index) => nodes[index])) fail(file, `link [${link}] points at a node that does not exist`);
  }
}

// 14. Rendered pictures: scripts/film/film.mjs writes down which facts it drew
const rendered = existsSync(join(root, RECORD)) ? readJson(RECORD) : {};
for (const name of Object.keys(films)) {
  if (rendered[name]?.data !== dataKey(name, readJson)) {
    fail(RECORD, `the pictures of "${name}" do not show the current facts. On a computer with a graphics card, run: npm run film`);
  }
  const { clips = {}, reels = {} } = rendered[name] ?? {};
  for (const file of [...Object.keys(clips).map((clip) => `${clip}.mp4`), ...Object.keys(reels).map((reel) => `${reel}.reel`)]) {
    if (!existsSync(join(root, "public", "film", file))) fail(RECORD, `public/film/${file} does not exist. Run: npm run film`);
  }
}

// Home page principles must link to a decision that exists
for (const principle of profile.principles ?? []) {
  if (!decisionIds.has(principle.decision)) {
    fail("content/profile.json", `principle "${principle.title}" links to "${principle.decision}", which is not in content/decisions.json`);
  }
}

// Superseded decisions must point at a decision that exists
for (const decision of decisions) {
  if (decision.superseded_by && !decisionIds.has(decision.superseded_by)) {
    fail("content/decisions.json", `${decision.id} is superseded by "${decision.superseded_by}", which does not exist`);
  }
}

if (errors.length > 0) {
  console.error(`check:content failed with ${errors.length} problem${errors.length === 1 ? "" : "s"}:\n`);
  for (const error of errors) console.error(`  ${error}`);
  process.exit(1);
}

console.log(`check:content passed: ${files.length} files, ${claims.length} claims, ${decisions.length} decisions.`);
