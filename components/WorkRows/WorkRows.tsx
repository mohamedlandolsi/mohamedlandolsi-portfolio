import Link from "next/link";
import { MetricValue } from "@/components/MetricValue/MetricValue";
import { SectionHead } from "@/components/SectionHead/SectionHead";
import { isPublished } from "@/lib/case-studies";
import { getFeaturedProjects, getSmallerBuilds, isTodo, type Project } from "@/lib/content";
import "./work.css";

/**
 * One project as an editorial entry: a meta column (period, role) beside the title, the one-liner,
 * four numbers over short rules (the same treatment as a case study's results), the stack as one
 * quiet line and the links. No box around it and no boxes inside it.
 */
function Entry({ project, compact = false }: { project: Project; compact?: boolean }) {
  const href = isPublished(project.slug) ? `/work/${project.slug}` : null;
  const repo = isTodo(project.links.repo) ? null : project.links.repo;
  const Title = compact ? "h4" : "h3";
  return (
    <article className={`work-entry reveal ${compact ? "work-entry-compact" : ""}`}>
      <div className="work-meta">
        <span className="work-period">{project.period}</span>
        <span className="work-role">{project.role}</span>
      </div>
      <div className="work-main">
        <Title className="work-title">{href ? <Link href={href}>{project.title}</Link> : project.title}</Title>
        <p className="work-desc">{project.one_liner}</p>
        <dl className="work-figs">
          {project.metrics.map((metric) => (
            <div key={metric.claim} className="work-fig">
              <dt>{metric.label}</dt>
              <dd>
                <MetricValue claim={metric.claim} className="work-num" />
              </dd>
            </div>
          ))}
        </dl>
        <div className="work-foot">
          <ul className="work-stack" aria-label="Stack">
            {project.stack.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
          {(href || repo) && (
            <div className="work-links">
              {href && (
                <Link href={href} className={compact ? "project-link-text" : "project-link-btn"}>
                  Read the case study
                </Link>
              )}
              {repo && (
                <a href={repo} className="project-link-text">
                  Repository on GitHub
                </a>
              )}
            </div>
          )}
        </div>
      </div>
    </article>
  );
}

/** The featured projects as entries, then the smaller builds in the same form, quieter. */
export function WorkRows() {
  const smaller = getSmallerBuilds();
  return (
    <section id="work" className="shell section" aria-labelledby="work-title">
      <SectionHead id="work-title" title="Work" tag="Projects" />
      <div className="work-list">
        {getFeaturedProjects().map((project) => (
          <Entry key={project.slug} project={project} />
        ))}
      </div>
      {smaller.length > 0 && (
        <div className="work-smaller">
          <h3 className="work-smaller-title">Smaller builds</h3>
          <div className="work-list work-list-smaller">
            {smaller.map((project) => (
              <Entry key={project.slug} project={project} compact />
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
