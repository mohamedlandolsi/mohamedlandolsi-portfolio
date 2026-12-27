import type { CSSProperties } from "react";
import { Film, filmNames, getFilm } from "@/components/Film/Film";
import { Lines, sentences } from "@/components/Lines/Lines";
import { figureNames, getFigure } from "@/components/Model/figures";
import { ProjectPicture } from "@/components/ProjectPicture/ProjectPicture";
import type { FilmPictures } from "@/components/Film/types";
import { getProject } from "@/lib/content";
import { CoverFacts } from "./CoverFacts";
import "./cover.css";

/** Where the thing in focus stands in both pictures. cover.css keeps it in the window, and the label beside it inside the margin. */
function focus({ wide, narrow = wide }: FilmPictures, at: string): CSSProperties {
  const [[x]] = wide.dark.spots[at];
  const [[narrowX, narrowY]] = narrow.dark.spots[at];
  const [width, height] = narrow.size;
  return { "--focus": x / 100, "--focus-x": narrowX / 100, "--focus-y": narrowY / 100, "--shape": height / width } as CSSProperties;
}

/** The first screen, filled by one rendered picture of the project: what it is, in one sentence, my role, the time and the code. */
export function FullCover({ slug, title }: { slug: string; title: string }) {
  const { home, cover } = getProject(slug);
  const film = filmNames.find((name) => name === cover?.film);
  const model = figureNames.find((name) => name === cover?.model);
  if (!film || !model || !cover?.alt || !cover.labels) {
    throw new Error(`The cover of "${slug}" needs a picture from scripts/film/films.mjs, the model in it, its description and its labels (content/projects.json)`);
  }
  return (
    <header className="cover">
      <ProjectPicture slug={slug}>
        <div className="cover-picture" style={focus(getFilm(film), cover.labels[0].at)}>
          <Film film={film} alt={cover.alt} labels={cover.labels} first />
        </div>
      </ProjectPicture>
      <div className="cover-words">
        <h1 className="cover-title">{title}</h1>
        <p className="cover-text">{cover.text ?? home.text}</p>
        <p className="cover-note">
          <Lines of={sentences(getFigure(model).note)} />
        </p>
        <CoverFacts slug={slug} className="cover-facts" />
      </div>
    </header>
  );
}
