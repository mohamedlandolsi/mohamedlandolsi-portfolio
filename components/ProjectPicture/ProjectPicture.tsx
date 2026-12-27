import { ViewTransition, type ReactNode } from "react";
import "./project-picture.css";

/** The type of a page change that starts at a project on the home page. Its link names it (`transitionTypes`). */
export const OPENS_PROJECT = "opens-project";

/**
 * The picture that stands for a project: its model on the home page, and the cover of its case study. Where both pages show it, the
 * browser takes it from one place to the other (ADR P-23). Back and Forward of the browser change the page without it.
 */
export function ProjectPicture({ slug, children }: { slug: string; children: ReactNode }) {
  return (
    <ViewTransition name={`picture-${slug}`} share={{ [OPENS_PROJECT]: "picture-opens", default: "picture-closes" }} default="none">
      {children}
    </ViewTransition>
  );
}
