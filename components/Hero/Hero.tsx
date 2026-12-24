import { Model } from "@/components/Model/Model";
import { getProfile } from "@/lib/content";

/** The last word before a comma or an "and" stays with the word before it, so every promise in the headline reads as one. */
const keepPairs = (headline: string) => headline.replace(/ (\S+)(?=,| and )/g, "\u00a0$1");

/** What I build, in one headline and one sentence, beside one real run of the engine. */
export function Hero() {
  const { role, tools, hero_headline_options, hero_headline_default, hero_text, availability, location, timezone, links } = getProfile();
  return (
    // The sieve turns a little towards the mouse anywhere in this section.
    <section className="shell shell-wide home-hero" aria-labelledby="hero-title" data-tilt-area="">
      <div>
        <p className="home-role">
          {role} <span>{tools.join(", ")}</span>
        </p>
        <h1 id="hero-title" className="type-display">
          {keepPairs(hero_headline_options[hero_headline_default])}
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
        <p className="home-status">{availability.short}</p>
        <p className="home-place">
          {location} ({timezone})
        </p>
      </div>
      <Model figure="sieve" className="home-sieve" replay first />
    </section>
  );
}
