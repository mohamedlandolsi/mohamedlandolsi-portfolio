import { getProfile } from "@/lib/content";
import { ogCard, ogContentType, ogSize } from "@/lib/og";

const profile = getProfile();

export const size = ogSize;
export const contentType = ogContentType;
export const alt = `${profile.name}, ${profile.role}: ${profile.hero_headline_options[profile.hero_headline_default]}`;

export default function Image() {
  return ogCard({
    title: profile.hero_headline_options[profile.hero_headline_default],
    text: `${profile.role}. ${profile.availability.short}`,
    picture: { film: "home" },
  });
}
