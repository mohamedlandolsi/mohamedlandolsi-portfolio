import { Fragment } from "react";
import { Timeline } from "@/components/charts/Timeline";
import { getProfile } from "@/lib/content";
import { withoutNote } from "@/lib/format";
import { getTimeline } from "@/lib/timeline";
import "./about.css";

/** Two paragraphs, education and languages, beside the work since June 2025. */
export function About() {
  const { about, education, languages } = getProfile();
  return (
    <section id="about" className="shell shell-wide chapter about" aria-labelledby="about-title">
      <div>
        <h2 id="about-title" className="type-chapter">
          About
        </h2>
        {about.map((paragraph) => (
          <p key={paragraph.slice(0, 32)} className="about-text">
            {paragraph}
          </p>
        ))}
        <ul className="about-facts">
          {education.map(({ school, degree, start, end }) => (
            <li key={school}>
              {withoutNote(degree)}, {withoutNote(school)}, {start} to {end}
            </li>
          ))}
          <li>
            {languages.map(({ name, level }, index) => (
              <Fragment key={name}>
                {index > 0 && ", "}
                <span className="inline-block">
                  {name} ({level.toLowerCase()})
                </span>
              </Fragment>
            ))}
          </li>
        </ul>
      </div>
      <Timeline groups={getTimeline()} />
    </section>
  );
}
