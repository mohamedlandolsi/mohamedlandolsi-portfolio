import { useId, type ReactNode } from "react";
import { InlineScript } from "@/components/InlineScript/InlineScript";
import { figureNames, type FigureName } from "@/components/Model/figures";
import { Model } from "@/components/Model/Model";
import { Source } from "@/components/mdx/Source";
import { getCaseStudyParts } from "@/lib/case-studies";
import { getClaim, getProject, isTodo, type ProjectCover } from "@/lib/content";
import { depthScript } from "./depth";
import { Reader } from "./Reader";
import { Zoom } from "./Zoom";
import "./case.css";

/** From this width the cover has its model beside the words (case.css). */
const COVER_FROM = 1080;

function CoverModel({ slug, cover }: { slug: string; cover: ProjectCover }) {
  const figure = figureNames.find((name) => name === cover.model) as FigureName | undefined;
  if (!figure) throw new Error(`The cover of "${slug}" names a model that does not exist: "${cover.model}" (content/projects.json)`);
  return (
    <div className={cover.wide_only ? "case-cover-wide" : undefined}>
      <Model figure={figure} first={cover.wide_only ? COVER_FROM : true} largest />
    </div>
  );
}

function CoverFact({ fact: { label, claim: id, text } }: { fact: NonNullable<ProjectCover["fact"]> }) {
  const sourceId = useId();
  const claim = id ? getClaim(id) : null;
  return (
    <div>
      <dt>{label}</dt>
      <dd>
        {claim ? (
          <span tabIndex={0} data-tip-host="" aria-describedby={sourceId}>
            {claim.value} {text}
            <Source id={sourceId} claim={claim} />
          </span>
        ) : (
          text
        )}
      </dd>
    </div>
  );
}

/** The first screen: what it is, in one sentence, with my role, the time, the code, and its 3D model. */
function Cover({ slug, title }: { slug: string; title: string }) {
  const { home, role, period, links, cover } = getProject(slug);
  return (
    <header className="case-cover">
      <div>
        <h1 className="type-display">{title}</h1>
        <p className="case-lede">{cover?.text ?? home.text}</p>
        <dl className="case-facts">
          <div>
            <dt>Role</dt>
            <dd>{role}</dd>
          </div>
          <div>
            <dt>When</dt>
            <dd>{period}</dd>
          </div>
          {cover?.fact && <CoverFact fact={cover.fact} />}
          {!isTodo(links.repo) && (
            <div>
              <dt>Code</dt>
              <dd>
                <a href={links.repo}>Repository on GitHub</a>
              </dd>
            </div>
          )}
        </dl>
      </div>
      {cover && <CoverModel slug={slug} cover={cover} />}
    </header>
  );
}

/**
 * A case study in parts (ADR P-18). A reader chooses how much of it to see: "1 minute" shows the first parts,
 * "5 minutes" a picture and one idea per part, "Everything" the full text as well. All of it is in the page.
 */
export function CaseStudy({ slug, title, children }: { slug: string; title: string; children: ReactNode }) {
  const { parts, depths } = getCaseStudyParts(slug);
  return (
    <>
      <Cover slug={slug} title={title} />
      <InlineScript html={depthScript(depths)} />
      <Reader slug={slug} parts={parts}>
        {children}
      </Reader>
      <Zoom />
    </>
  );
}
