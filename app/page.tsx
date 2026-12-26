import { About } from "@/components/About/About";
import { Contact } from "@/components/Contact/Contact";
import { Hero } from "@/components/Hero/Hero";
import { JsonLd } from "@/components/JsonLd/JsonLd";
import { LightUp } from "@/components/LightUp/LightUp";
import { Opening } from "@/components/Opening/Opening";
import { Rules } from "@/components/Rules/Rules";
import { Tools } from "@/components/Tools/Tools";
import { Work } from "@/components/Work/Work";
import { getProfile } from "@/lib/content";
import { pageMetadata } from "@/lib/metadata";
import { homeGraph } from "@/lib/structured-data";
import "./home.css";
import "./home-motion.css";

const profile = getProfile();

export const metadata = pageMetadata({ description: profile.positioning, path: "/" });

export default function Home() {
  return (
    <>
      {/* schema.org: the site, this profile page and the person, from profile.json only. */}
      <JsonLd graph={homeGraph()} />
      <Hero />
      <Opening parts={[".work-lead", ".work-pairs", "#work + .chapter", "#how-i-work", "#about", "#contact"]} />
      <Work />
      <Tools />
      <Rules />
      <About />
      <Contact />
      <LightUp parts=".chapter :is(.type-chapter, .type-entry), .work-facts, .rules > li, .tool-grid tbody tr, .timeline tbody tr" />
    </>
  );
}
