// The rendered pictures of the site: the model each one shows, the facts it is drawn from, its sizes.
// Camera and light are in shots.mjs. This file is plain JavaScript without packages, because
// scripts/check-content.mjs reads it before every build and stops when a picture shows old facts.

import { createHash } from "node:crypto";

function claim(read, id) {
  const found = read("content/claims.json").find((candidate) => candidate.id === id);
  if (!found) throw new Error(`A rendered picture shows claim ${id}, which is not in content/claims.json`);
  return found.data ?? found.value;
}

function sieve(slug) {
  return (read) => {
    const { order, rejected, passed } = read("content/projects.json").find((project) => project.slug === slug).sieve;
    return [order.rules, rejected.map(({ short, count }) => [short, count]), passed.value];
  };
}

function workflow(slug) {
  return (read) => {
    const { nodes, links, end, review } = read(`content/workflows/${slug}.json`);
    return [nodes.map(({ name, x, y, stage, type }) => [name === end, x, y, stage, type]), links, review];
  };
}

const claims =
  (...ids) =>
  (read) =>
    ids.map((id) => claim(read, id));

/** The four small projects of the home page stand side by side in one size. */
const card = { sizes: { wide: [1200, 800] }, samples: 256 };

/**
 * `model` is a figure of components/Model/figures.ts, `facts` everything in content/ that can change its shape.
 * `sizes` are in pixels: `narrow` is the picture for phones, where it needs one of its own. `samples` are the
 * ways of light that are followed for every pixel. The `quality` of a clip is the CRF of H.264: lower is better.
 *
 * A `reel` follows the scroll position, so the page needs every picture of it by itself. All are in one file, as AVIF, and
 * `quality` is their CRF. It has the size of the still, which is its first picture.
 */
export const films = {
  home: {
    model: "sieve",
    facts: sieve("personal-gtm-engine"),
    sizes: { wide: [1920, 1200], narrow: [800, 960] },
    samples: 400,
    clip: {
      frames: 96,
      wide: { size: [1280, 800], dark: { samples: 72, quality: 25 }, light: { samples: 128, quality: 24 } },
      narrow: { size: [640, 768], dark: { samples: 80, quality: 26 }, light: { samples: 64, quality: 24 } },
    },
  },
  fall: {
    model: "sieve",
    facts: sieve("personal-gtm-engine"),
    sizes: { wide: [1600, 1000], narrow: [720, 1440] },
    samples: 256,
    reel: {
      wide: { frames: 160, samples: 48, quality: 34 },
      narrow: { frames: 112, samples: 48, quality: 34 },
    },
  },
  engine: { model: "engine-map", facts: workflow("personal-gtm-engine"), sizes: { wide: [1760, 902] }, samples: 256 },
  radar: { model: "radar", facts: claims("J10", "J12", "J17", "J18"), ...card },
  platform: { model: "platform", facts: () => null, ...card },
  signals: { model: "signals", facts: claims("S2", "S3", "S5"), ...card },
  leads: { model: "leads", facts: claims("P5"), ...card },
  "engine-cover": {
    model: "engine-map",
    facts: workflow("personal-gtm-engine"),
    sizes: { wide: [1920, 1080], narrow: [800, 960] },
    samples: 400,
  },
};

export const palettes = ["dark", "light"];

/** Short enough to read in a file, long enough to tell two versions apart. */
export const keyOf = (value) => createHash("sha256").update(typeof value === "string" ? value : JSON.stringify(value)).digest("hex").slice(0, 12);

/** Changes with every fact a film shows. `read` gives the content of a JSON file. */
export const dataKey = (name, read) => keyOf([films[name].model, films[name].facts(read)]);

/** Written by film.mjs: the keys of what was rendered. */
export const RECORD = "components/Film/pictures/made.json";
