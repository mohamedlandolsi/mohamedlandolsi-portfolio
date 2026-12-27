import { Film } from "@/components/Film/Film";
import { Lines, sentences } from "@/components/Lines/Lines";
import { getFigure } from "@/components/Model/figures";
import { getProfile } from "@/lib/content";
import { getRun } from "./run";

/** The clauses of the headline, so that every promise in it reads as one. */
const clauses = (headline: string) => headline.split(/(?<=[,:.]) | (?=and |that )/);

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
