import { CopyButton } from "@/components/CopyButton/CopyButton";
import { getProfile, isTodo } from "@/lib/content";
import "./contact.css";

export function Contact() {
  const { availability, links } = getProfile();
  const profiles = [
    { label: "LinkedIn", href: links.linkedin },
    { label: "GitHub", href: links.github },
  ].filter((link) => !isTodo(link.href));

  return (
    <section id="contact" className="shell shell-wide chapter contact" aria-labelledby="contact-title">
      <h2 id="contact-title" className="type-chapter">
        {availability.short}
      </h2>
      <p className="contact-note">
        {availability.hours} {availability.relocation}
      </p>
      <p className="contact-mail">
        <a href={`mailto:${links.email}`}>{links.email}</a>
      </p>
      <div className="contact-actions">
        <CopyButton text={links.email} label="Copy e-mail" status="E-mail address copied" primary />
        {profiles.map((link) => (
          <a key={link.label} href={link.href} className="button">
            {link.label}
          </a>
        ))}
        <a href={links.cv_pdf} className="button">
          Download CV (PDF)
        </a>
      </div>
    </section>
  );
}
