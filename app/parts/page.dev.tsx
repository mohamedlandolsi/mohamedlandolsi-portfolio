import type { Metadata } from "next";
import type { ReactNode } from "react";
import { BarPair } from "@/components/charts/BarPair";
import { DotPlot } from "@/components/charts/DotPlot";
import { Timeline } from "@/components/charts/Timeline";
import { ToolGrid } from "@/components/charts/ToolGrid";
import { UnitKey, UnitRows, Units } from "@/components/charts/Units";
import { figureKey, figureNames, getFigure } from "@/components/Model/figures";
import { Model } from "@/components/Model/Model";
import { getClaim, getClaimData, getProjects, getSieve } from "@/lib/content";
import { upperFirst } from "@/lib/format";
import { getTimeline } from "@/lib/timeline";
import { getToolUse } from "@/lib/tools";
import { PartsTools } from "./PartsTools";

// Every model and chart of the site with its real data, for checking them and for the still pictures
// (scripts/render-stills.mjs). Only a page under `next dev`: see pageExtensions in next.config.ts.

export const metadata: Metadata = { title: "Parts", robots: { index: false, follow: false } };

const orders = figureNames.map((name) => ({ name, key: figureKey(getFigure(name)), sizes: getFigure(name).sizes }));
const { rejected, passed } = getSieve("personal-gtm-engine");
const credits = getClaimData("G16", "now", "before");
const review = getClaimData("G69", "engine_approved", "engine_reviewed");
const agent = getClaimData("G72", "inserted", "routed", "rejected");
const providers = (id: string) => {
  const { tapline, apify } = getClaimData(id, "tapline", "apify");
  return [{ who: "Tapline", score: tapline }, { who: "Apify", score: apify }];
};

function Part({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="mt-16">
      <h3 className="type-h3 mb-5">{title}</h3>
      {children}
    </div>
  );
}

export default function PartsPage() {
  return (
    <div className="shell shell-wide py-16">
      <h1 className="type-h1">Parts</h1>
      <p className="lead mt-4">Every model and chart with its real data. Development server only.</p>
      <PartsTools orders={orders} />

      <h2 className="type-h2 mt-16">Models</h2>
      <div className="grid gap-x-14 lg:grid-cols-2">
        <Part title="One run of the engine">
          <Model figure="sieve" className="max-h-[724px]" replay />
        </Part>
      </div>
      <Part title="Workflow of the Personal GTM Engine">
        <Model figure="engine-map" replay />
      </Part>
      <Part title="Workflow of the Job Radar">
        <Model figure="radar-map" replay />
      </Part>
      <div className="grid gap-x-14 lg:grid-cols-2">
        <Part title="Job Radar">
          <Model figure="radar" replay />
        </Part>
        <Part title="Wavess">
          <Model figure="platform" replay />
        </Part>
        <Part title="Signal Machine">
          <Model figure="signals" replay />
        </Part>
        <Part title="Pharmacy lead table">
          <Model figure="leads" replay />
        </Part>
      </div>

      <h2 className="type-h2 mt-24">Charts</h2>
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
        <ToolGrid projects={getProjects().map(({ title }) => title.replace(/ \(.+\)$/, ""))} tools={getToolUse()} />
      </Part>
      <Part title="Timeline">
        <div className="max-w-[600px]">
          <Timeline rows={getTimeline()} />
        </div>
      </Part>
    </div>
  );
}
