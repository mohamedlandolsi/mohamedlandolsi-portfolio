import { Fragment } from "react";
import { Film } from "@/components/Film/Film";
import { getFigure } from "@/components/Model/figures";
import { getProfile } from "@/lib/content";
import { getRun } from "./run";

/** Text whose lines end between its parts and never inside one, in the web font and in the font that stands in for it. */
function Lines({ of }: { of: string[] }) {
  return of.map((part, index) => (
    <Fragment key={part}>
      {index > 0 && " "}
      <span>{part}</span>
    </Fragment>
  ));
}

/** The clauses of the headline, so that every promise in it reads as one. */
const clauses = (headline: string) => headline.split(/(?<=[,:.]) | (?=and |that )/);
const sentences = (text: string) => text.split(/(?<=\.) /);

/** What I build, in one headline and one sentence, on the picture of one real run of the engine. */
export function Hero() {
  const { role, tools, hero_headline_options, hero_headline_default, hero_text, availability, location, timezone, links } = getProfile();
  return (
    <section className="home-hero" aria-labelledby="hero-title">
      <div className="shell shell-wide home-words">
        <p className="home-role">
          {role} <span>{tools.join(", ")}</span>
        </p>
        <h1 id="hero-title" className="type-display">
          <Lines of={clauses(hero_headline_options[hero_headline_default])} />
        </h1>
        <p className="home-promise">{hero_text}</p>
        <div className="home-actions">
          <a href="#work" className="button button-primary">
            See the work
          </a>
          <a href={links.cv_pdf} className="button">
            Download CV (PDF)
          </a>
        </div>
      </div>
      <div className="home-film">
        <Film film="home" {...getRun()} column="passed" first />
      </div>
      <div className="shell shell-wide home-foot">
        <p>
          {availability.short}{" "}
          <span>
            {location} ({timezone})
          </span>
        </p>
        <p className="home-note">
          <Lines of={sentences(getFigure("sieve").note)} />
        </p>
      </div>
    </section>
  );
}
