import claimsJson from "@/content/claims.json";
import decisionsJson from "@/content/decisions.json";
import experienceJson from "@/content/experience.json";
import profileJson from "@/content/profile.json";
import projectsJson from "@/content/projects.json";
import skillsJson from "@/content/skills.json";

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
  location: string;
  timezone: string;
  availability: { status: string; short: string; text: string; relocation: string };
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
  /** "How I work" on the home page: each ends with a link to the decision that shows it. */
  principles: { title: string; text: string; decision: string }[];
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

export interface SieveBin {
  reason: string;
  /** Lower-case name used inside a sentence ("timezone 234"). */
  short: string;
  count: number;
  rule: string;
}

export interface Sieve {
  claim: string;
  date: string;
  input: { value: number; label: string };
  gate_label: string;
  rejected: SieveBin[];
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
}

export interface Project {
  slug: string;
  title: string;
  one_liner: string;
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
  links: { repo?: string; loom?: string };
  featured: boolean;
  /** A small build shown as one line under the work cards on the home page, with no case study. */
  smaller_build?: boolean;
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
const projects = (projectsJson as Project[]).toSorted((a, b) => a.order - b.order);
const skills: Skills = skillsJson;
const decisions = decisionsJson as Decision[];
const claims = claimsJson as Claim[];

const claimsById = new Map(claims.map((claim) => [claim.id, claim]));
const decisionsById = new Map(decisions.map((decision) => [decision.id, decision]));

export function getProfile(): Profile {
  return profile;
}

export function getExperience(): Experience[] {
  return experience;
}

export function getProjects(): Project[] {
  return projects;
}

export function getFeaturedProjects(): Project[] {
  return projects.filter((project) => project.featured);
}

export function getSmallerBuilds(): Project[] {
  return projects.filter((project) => project.smaller_build && !project.featured);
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

/** The short label a project gives a claim in its metrics, or the claim's own label. */
export function getMetricLabel(id: string): string {
  for (const project of projects) {
    const metric = project.metrics.find((candidate) => candidate.claim === id);
    if (metric) return metric.label;
  }
  return getClaim(id).label;
}

/** The sieve data of a project. Fails the build if the counts do not add up. */
export function getSieve(slug: string): Sieve {
  const { sieve } = getProject(slug);
  if (!sieve) throw new Error(`Project "${slug}" has no sieve (content/projects.json)`);
  const rejected = sieve.rejected.reduce((sum, bin) => sum + bin.count, 0);
  if (rejected + sieve.passed.value !== sieve.input.value) {
    throw new Error(
      `Sieve counts for "${slug}" do not add up: ${rejected} rejected + ${sieve.passed.value} passed is not ${sieve.input.value}`,
    );
  }
  return sieve;
}

/** Placeholder facts start with "TODO" in content/. They are never rendered. */
export function isTodo(value: string | undefined | null): boolean {
  return !value || value.trim().toUpperCase().startsWith("TODO");
}
