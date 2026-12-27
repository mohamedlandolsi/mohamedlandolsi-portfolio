import { useId } from "react";
import { Source } from "@/components/mdx/Source";
import { getClaim, getProject, isTodo, type ProjectCover } from "@/lib/content";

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

/** My role, the time, one fact of the project and its code. */
export function CoverFacts({ slug, className }: { slug: string; className: string }) {
  const { role, period, links, cover } = getProject(slug);
  return (
    <dl className={className}>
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
  );
}
