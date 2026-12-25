import type { Metadata } from "next";
import { BarPair } from "@/components/charts/BarPair";
import { DotPlot } from "@/components/charts/DotPlot";
import { Timeline } from "@/components/charts/Timeline";
import { ToolGrid } from "@/components/charts/ToolGrid";
import { UnitKey, UnitRows, Units } from "@/components/charts/Units";
import { diagrams, type DiagramName } from "@/components/diagrams";
import { Film, filmNames, getFilm, type FilmLabel } from "@/components/Film/Film";
import { Diagram } from "@/components/mdx/Diagram";
import { figureKey, figureNames, getFigure } from "@/components/Model/figures";
import { Model } from "@/components/Model/Model";
import { getClaim, getClaimData, getProjects, getSieve } from "@/lib/content";
import { upperFirst } from "@/lib/format";
import { getTimeline } from "@/lib/timeline";
import { getToolUse } from "@/lib/tools";
import { Colors, Controls, Type } from "./Basics";
import { Chapter, Part } from "./Part";
import { PartsTools } from "./PartsTools";

// Every part of the site with its real data, for checking it in both palettes and for the still pictures of the
// models (scripts/render-stills.mjs). Only a page under `next dev`: see pageExtensions in next.config.ts.

export const metadata: Metadata = { title: "Parts", robots: { index: false, follow: false } };

const orders = figureNames.map((name) => ({ name, key: figureKey(getFigure(name)), sizes: getFigure(name).sizes }));
const { input, rejected, passed } = getSieve("personal-gtm-engine");
const credits = getClaimData("G16", "now", "before");
const review = getClaimData("G69", "engine_approved", "engine_reviewed");
const agent = getClaimData("G72", "inserted", "routed", "rejected");
const providers = (id: string) => {
  const { tapline, apify } = getClaimData(id, "tapline", "apify");
  return [{ who: "Tapline", score: tapline }, { who: "Apify", score: apify }];
};

const runLabels: FilmLabel[] = [
  { at: "rejected", value: `${rejected.reduce((sum, { count }) => sum + count, 0)} of ${input.value}`, text: "rejected by rules", before: true },
  { at: "passed", value: String(passed.value), text: passed.label, tone: "pass" },
  { at: "review", value: "My review", text: "before anything is sent", tone: "human" },
];
const { wide: run } = getFilm("home");

export default function PartsPage() {
  return (
    <>
      <div className="shell shell-wide pt-16">
        <h1 className="type-display">Parts</h1>
        <p className="mt-6">Every part of the site with its real data. The button in the header switches the palette. This page exists on the development server only.</p>
        <Chapter title="Colors">
          <Colors />
        </Chapter>
        <Chapter title="Type">
          <Type />
        </Chapter>
        <Chapter title="Controls">
          <Controls />
        </Chapter>
        <Chapter title="Pictures">
          <p>Rendered by scripts/film from the shapes and numbers of the models below. The labels are HTML.</p>
        </Chapter>
      </div>

      <Film film="home" alt="The last plates of the sieve, the companies that passed and the ring that stands for my review." labels={runLabels} className="my-10" />
      <div className="shell shell-wide">
        <Part title="The clip of the first screen">
          {(["dark", "light"] as const).map((palette) => (
            <div key={palette} className="film-picture" data-palette={palette}>
              <video className="w-full" src={run[palette].clip} poster={run[palette].src} width={run.size[0]} height={run.size[1]} controls loop muted playsInline preload="none" />
            </div>
          ))}
        </Part>
        <div className="mt-16 grid gap-x-7 gap-y-10 lg:grid-cols-2">
          {filmNames
            .filter((name) => name !== "home")
            .map((name) => (
              <figure key={name}>
                <Film film={name} alt={`Rendered picture: ${name}`} />
                <figcaption className="type-meta mt-3">{name}</figcaption>
              </figure>
            ))}
        </div>

        <Chapter title="Models">
          <div>
            <PartsTools orders={orders} />
          </div>
          <Part title="One run of the engine">
            <div className="max-w-[640px]">
              <Model figure="sieve" className="max-h-[724px]" replay />
            </div>
          </Part>
          <Part title="Workflow of the Personal GTM Engine">
            <Model figure="engine-map" replay />
          </Part>
          <Part title="Workflow of the Job Radar">
            <Model figure="radar-map" replay />
          </Part>
          <div className="mt-16 grid gap-x-14 gap-y-16 lg:grid-cols-2">
            {(["radar", "platform", "signals", "leads"] as const).map((name) => (
              <div key={name}>
                <h3 className="type-entry mb-6">{upperFirst(name)}</h3>
                <Model figure={name} replay />
              </div>
            ))}
          </div>
        </Chapter>

        <Chapter title="Charts">
          <Part title="Unit rows: what the rules rejected">
            <UnitRows rows={[...rejected.map(({ count, reason }) => ({ count, label: reason })), { count: passed.value, label: upperFirst(passed.label), tone: "pass" as const }]} />
          </Part>
          <Part title="Unit rows: calls of the scheduled agent">
            <UnitRows
              rows={[
                { count: agent.inserted, label: "Leads inserted", tone: "pass" },
                { count: agent.routed, label: "Jobs routed to the Job Radar", tone: "pass" },
                { count: agent.rejected, label: "Rejected" },
              ]}
            />
          </Part>
          <Part title="Units in two tones: engine drafts after my review">
            <p className="mb-2">
              {review.engine_approved} of {review.engine_reviewed} approved
            </p>
            <Units
              parts={[
                { count: review.engine_approved, tone: "human" },
                { count: review.engine_reviewed - review.engine_approved, tone: "off" },
              ]}
            />
            <div className="mt-4">
              <UnitKey items={[{ tone: "human", label: "Approved by me" }, { tone: "off", label: "Not approved" }]} />
            </div>
          </Part>
          <Part title="Dot plot: Tapline against Apify, scores from 0 to 100">
            <DotPlot
              rows={[
                { name: "Hiring signals", scores: providers("B12") },
                { name: "Company facts", scores: providers("B13") },
                { name: "Triggers", note: "Both news searches fell under the precision floor", scores: [{ who: "Tapline", score: getClaimData("B14", "tapline").tapline }] },
                { name: "Decision maker", scores: providers("B15") },
                { name: "Contact check", scores: providers("B16") },
              ]}
            />
          </Part>
          <Part title="Bar pair: Clay credits per enriched account">
            <BarPair
              rows={[
                { label: "Three AI calls", value: credits.before, text: credits.before.toFixed(1) },
                { label: "One structured call", value: credits.now, text: getClaim("G16").value, lit: true },
              ]}
            />
          </Part>
          <Part title="Tool grid">
            <ToolGrid projects={getProjects().map(({ home }) => home.short_name)} tools={getToolUse()} />
          </Part>
          <Part title="Timeline">
            <div className="max-w-[600px]">
              <Timeline groups={getTimeline()} />
            </div>
          </Part>
        </Chapter>

        <Chapter title="Drawings">
          {/* Their columns come from the text of a case study. */}
          <div className="case-text">
            {(Object.keys(diagrams) as DiagramName[]).map((name) => (
              <Part key={name} title={upperFirst(name.replaceAll("-", " "))}>
                <Diagram name={name} alt={`Drawing: ${name}`} />
              </Part>
            ))}
          </div>
        </Chapter>
      </div>
    </>
  );
}
