import { useId } from "react";
import { Source } from "@/components/mdx/Source";
import { getClaim, getProject, isTodo, type ProjectCover } from "@/lib/content";

function CoverFact({ fact: { label, claim: id, text, href } }: { fact: NonNullable<ProjectCover["facts"]>[number] }) {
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
        ) : href ? (
          <a href={href} download>
            {text}
          </a>
        ) : (
          text
        )}
      </dd>
    </div>
  );
}

/** My role, the time, what else a reader needs to know first, and the code. */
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
      {cover?.facts?.map((fact) => (
        <CoverFact key={fact.label} fact={fact} />
      ))}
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
