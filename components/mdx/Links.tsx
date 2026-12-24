import Link from "next/link";
import { getDecisions, getProject, isTodo } from "@/lib/content";

/** Repo, Loom and the project's decisions. Links still marked TODO in content/ are left out. */
export function Links({ slug }: { slug: string }) {
  const project = getProject(slug);
  const decisions = getDecisions().filter((decision) => decision.project === slug).length;
  const links = [
    { label: "Repository on GitHub", href: project.links.repo },
    { label: "Loom walkthrough", href: project.links.loom },
    { label: "Watch the walkthrough", href: project.video ? "#walkthrough" : undefined },
  ].filter((link): link is { label: string; href: string } => !isTodo(link.href));

  if (links.length === 0 && decisions === 0) return null;
  return (
    <ul className="case-links">
      {links.map((link) => (
        <li key={link.label}>
          <a href={link.href} className="button">
            {link.label}
          </a>
        </li>
      ))}
      {decisions > 0 && (
        <li>
          <Link href={`/decisions#${slug}`} className="button">
            All {decisions} decisions for this project
          </Link>
        </li>
      )}
    </ul>
  );
}
