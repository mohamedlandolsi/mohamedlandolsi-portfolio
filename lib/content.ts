import claimsJson from "@/content/claims.json";
import decisionsJson from "@/content/decisions.json";
import experienceJson from "@/content/experience.json";
import profileJson from "@/content/profile.json";
import projectsJson from "@/content/projects.json";
import skillsJson from "@/content/skills.json";
import { scorecardCounts } from "./scorecard";
import { fillScorecard } from "./scorecard-counts.mjs";

// Types: one per file in content/

export interface Profile {
  name: string;
  role: string;
  role_short: string;
  positioning: string;
  /** The tools named in the hero, in order. */
  tools: string[];
  hero_headline_options: string[];
  hero_headline_default: number;
  /** The one sentence under the headline. */
  hero_text: string;
  location: string;
  timezone: string;
  /** `short` is the headline of the contact section; `hours` and `relocation` follow it. */
  availability: { status: string; short: string; hours: string; relocation: string };
  links: {
    email: string;
    linkedin: string;
    github: string;
    site: string;
    cv_pdf: string;
    loom_gtm_engine: string;
    site_repo: string;
  };
  languages: { name: string; level: string }[];
  education: { school: string; degree: string; start: string; end: string }[];
  about: string[];
  /** The rules on the home page: one sentence, the number that shows it and the decision behind it. */
  principles: { title: string; text: string; proof: HomeNumber; decision: string }[];
  never_publish: string[];
}

export interface ExperienceHighlight {
  text: string;
  claims: string[];
  verify?: string;
}

export interface Experience {
  id: string;
  company: string;
  company_context?: string;
  title: string;
  type: string;
  location: string;
  start: string;
  end: string;
  summary: string;
  highlights: ExperienceHighlight[];
  stack: string[];
  case_study?: string;
  show_on_home?: boolean;
}

export interface ProjectMetric {
  claim: string;
  value: string;
  label: string;
}

/** A number on the home page, with the few words it needs there. The number itself always comes from the claim. */
export interface HomeNumber {
  claim: string;
  /** A number from the data of the claim, by its name, in place of the claim's value. */
  data?: string;
  /** The claim that holds the total: "354 of 377". */
  of?: string;
  label: string;
}

/** What the home page says about a project. The full account is in its case study. */
export interface ProjectHome {
  /** For the columns of the tool grid. */
  short_name: string;
  text: string;
  /** What kind of work it was, for the timeline. A project from a job stands under the job there. */
  note?: string;
  numbers: HomeNumber[];
}

/** The first screen of a case study, beside its title. */
export interface ProjectCover {
  /** The 3D model, by its name in components/Model/figures.ts. Under the words of a rendered picture stands the note of its model. */
  model: string;
  /** The rendered picture, by its name in scripts/film/films.mjs. */
  film?: string;
  /** What that picture shows, for readers who do not see it, and the names on it (`spots` in scripts/film/shots.mjs). */
  alt?: string;
  labels?: { at: string; value: string; text: string; tone?: "pass" | "human" }[];
  /** What it is and what it is for, where the line of the home page (`home.text`) is too short to say both. */
  text?: string;
  /** The same model follows in the next part, so a phone does not show it twice. */
  wide_only?: boolean;
  /** What stands next to role and period. A number in it comes from the claim. `href` makes the text a link. */
  facts?: { label: string; claim?: string; text: string; href?: string }[];
}

export interface SieveBin {
  reason: string;
  /** Lower-case name used inside a sentence and on the 3D model ("rejected: timezone"). */
  short: string;
  count: number;
  rule: string;
}

export interface Sieve {
  claim: string;
  date: string;
  input: { value: number; label: string };
  gate_label: string;
  /** Largest first. */
  rejected: SieveBin[];
  /** The rules in the order they run, by the short names of `rejected`. A claim of its own. */
  order: { claim: string; rules: string[] };
  passed: { value: number; label: string };
  next: string[];
  caption: string;
}

/** A narrated walkthrough in public/video/, with every prospect name covered before it got there. */
export interface Video {
  /** Paths under public/, starting with "/video/". */
  file: string;
  poster: string;
  captions: string;
  width: number;
  height: number;
  /** Accessible name of the player, and the title of its own page. */
  title: string;
  /** One sentence for its own page, its metadata and search results. */
  description: string;
  /** ISO date the video went live. */
  published: string;
}

/** A redacted screenshot in public/screenshots/, shown in the project's case study. */
export interface Screenshot {
  id: string;
  /** Path under public/, starting with "/screenshots/". */
  file: string;
  alt: string;
  caption: string;
  /** Mostly white. The dark palette shows it dimmed until the pointer is on it. */
  bright?: boolean;
}

export interface Project {
  slug: string;
  title: string;
  /** Not a running system. A study stands after the systems on the home page, in a row of its own. */
  kind?: "study";
  one_liner: string;
  home: ProjectHome;
  /** Set once the case study is written in parts (components/CaseStudy). */
  cover?: ProjectCover;
  role: string;
  period: string;
  status: string;
  stack: string[];
  metrics: ProjectMetric[];
  /** The project's lines on /cv, in place of the one-liner, each with the claims behind its numbers. */
  cv_highlights?: ExperienceHighlight[];
  sieve?: Sieve;
  screenshots?: Screenshot[];
  video?: Video;
  /** `data` is a file under public/ that holds the data of the project. */
  links: { repo?: string; loom?: string; data?: string };
  /** On the CV. The home page shows every project. */
  featured: boolean;
  order: number;
  notes?: string;
}

export interface SkillGroup {
  name: string;
  items: string[];
}

export interface Skills {
  groups: SkillGroup[];
}

export type DecisionStatus = "accepted" | "superseded" | "superseded in part";

export interface Decision {
  id: string;
  project: string;
  title: string;
  status: DecisionStatus;
  superseded_by: string | null;
  context: string;
  decision: string;
  tradeoffs: string;
  source_internal: string;
}

export type ClaimStatus = "verified" | "self-reported" | "target";

export interface Claim {
  id: string;
  value: string;
  label: string;
  inline: string;
  /** The numbers of the claim by name, for charts and models. Each one also stands in its text. */
  data?: Record<string, number>;
  source: string;
  date: string;
  status: ClaimStatus;
}

// Loaders

const profile: Profile = profileJson;
const experience: Experience[] = experienceJson;
const skills: Skills = skillsJson;
// The numbers of the scorecard stand in its own file, and its claims read them from there.
const claims = (claimsJson as Claim[]).map((claim) => fillScorecard(claim, scorecardCounts));

const claimsById = new Map(claims.map((claim) => [claim.id, claim]));

// A text can hold the number of a claim as "{G1}".
const projects = (projectsJson as Project[]).map(fillProject).toSorted((a, b) => a.order - b.order);
const decisions = (decisionsJson as Decision[]).map((entry) => ({ ...entry, decision: fillClaims(entry.decision), tradeoffs: fillClaims(entry.tradeoffs) }));
const decisionsById = new Map(decisions.map((decision) => [decision.id, decision]));

function fillProject(project: Project): Project {
  const { one_liner, home, cover } = project;
  return {
    ...project,
    one_liner: fillClaims(one_liner),
    home: { ...home, text: fillClaims(home.text) },
    ...(cover && {
      cover: { ...cover, ...(cover.text && { text: fillClaims(cover.text) }), facts: cover.facts?.map((fact) => ({ ...fact, text: fillClaims(fact.text) })) },
    }),
  };
}

export function getProfile(): Profile {
  return profile;
}

export function getExperience(): Experience[] {
  return experience;
}

export function getProjects(): Project[] {
  return projects;
}

export function getProject(slug: string): Project {
  const project = projects.find((candidate) => candidate.slug === slug);
  if (!project) throw new Error(`Unknown project "${slug}" (content/projects.json)`);
  return project;
}

export function getSkills(): Skills {
  return skills;
}

export function getDecisions(): Decision[] {
  return decisions;
}

export function getDecision(id: string): Decision {
  const decision = decisionsById.get(id);
  if (!decision) throw new Error(`Unknown decision "${id}" (content/decisions.json)`);
  return decision;
}

export function getClaims(): Claim[] {
  return claims;
}

/** Every number on the site goes through here. An unknown ID fails the build. */
export function getClaim(id: string): Claim {
  const claim = claimsById.get(id);
  if (!claim) throw new Error(`Unknown claim "${id}" (content/claims.json)`);
  return claim;
}

/** Numbers of a claim by name, for a chart or a model. An unknown name fails the build. */
export function getClaimData<Name extends string>(id: string, ...names: Name[]): Record<Name, number> {
  const { data = {} } = getClaim(id);
  const missing = names.filter((name) => data[name] === undefined);
  if (missing.length > 0) throw new Error(`Claim "${id}" has no data for "${missing.join('", "')}" (content/claims.json)`);
  return Object.fromEntries(names.map((name) => [name, data[name]])) as Record<Name, number>;
}

/** The value of a claim that is one plain number ("377", "1,039"). Anything else fails the build. */
export function getClaimNumber(id: string): number {
  const { value } = getClaim(id);
  if (!/^\d[\d,]*(\.\d+)?$/.test(value)) throw new Error(`Claim "${id}" is not one number but "${value}" (content/claims.json)`);
  return Number(value.replaceAll(",", ""));
}

/** A number as text: "285", "354 of 377", "16,835". */
export function getHomeNumber({ claim, data, of }: Omit<HomeNumber, "label">): string {
  const value = data ? getClaimData(claim, data)[data].toLocaleString("en") : getClaim(claim).value;
  return of ? `${value} of ${getClaim(of).value}` : value;
}

/** Puts the numbers into a line of text: "{G1} companies in", "0 from {G68.startup_sends} sends". */
export function fillClaims(text: string): string {
  return text.replace(/\{([A-Z]+\d+)(?:\.(\w+))?\}/g, (_, claim: string, data?: string) => getHomeNumber({ claim, data }));
}

/** The short label a project gives a claim in its metrics, or the claim's own label. */
export function getMetricLabel(id: string): string {
  for (const project of projects) {
    const metric = project.metrics.find((candidate) => candidate.claim === id);
    if (metric) return metric.label;
  }
  return getClaim(id).label;
}

/** The sieve data of a project. Fails the build if the counts do not add up or a rule has no place in the order. */
export function getSieve(slug: string): Sieve {
  const { sieve } = getProject(slug);
  if (!sieve) throw new Error(`Project "${slug}" has no sieve (content/projects.json)`);
  const rejected = sieve.rejected.reduce((sum, bin) => sum + bin.count, 0);
  if (rejected + sieve.passed.value !== sieve.input.value) {
    throw new Error(
      `Sieve counts for "${slug}" do not add up: ${rejected} rejected + ${sieve.passed.value} passed is not ${sieve.input.value}`,
    );
  }
  const names = sieve.rejected.map(({ short }) => short);
  if (names.toSorted().join() !== sieve.order.rules.toSorted().join()) {
    throw new Error(`The order of the sieve for "${slug}" does not name every rule once (content/projects.json)`);
  }
  return sieve;
}

/** Placeholder facts start with "TODO" in content/. They are never rendered. */
export function isTodo(value: string | undefined | null): boolean {
  return !value || value.trim().toUpperCase().startsWith("TODO");
}
