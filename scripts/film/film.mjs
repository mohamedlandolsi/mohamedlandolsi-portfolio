// Renders the pictures and clips of the site from its own 3D models and data.
//
//   npm run film            what is outdated, because a number, a shape, a shot or the renderer has changed
//   npm run film -- home    this film again, whatever has changed (the names are in films.mjs)
//
// It needs a graphics card, Chrome or Edge (a version with WebGPU) and ffmpeg. A picture takes about half a
// minute, a clip or a reel two to ten. The pictures go to components/Film/pictures/, the clips and reels to
// public/film/. All are committed, because the server that builds the site has no graphics card.

import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { spot } from "./camera.mjs";
import { openClip, openReel, writeStill } from "./encode.mjs";
import { dataKey, films, keyOf, palettes, RECORD } from "./films.mjs";
import { openRenderer, program } from "./renderer.mjs";
import { buildScene } from "./scene.mjs";
import { shots } from "./shots.mjs";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const readJson = (file) => JSON.parse(readFileSync(path.join(root, file), "utf8"));
const wanted = process.argv.slice(2);
const unknown = wanted.find((name) => !films[name]);
if (unknown) throw new Error(`There is no film "${unknown}". The names are: ${Object.keys(films).join(", ")}`);

const pictureFile = (name) => path.join("components", "Film", "pictures", `${name}.webp`);
const clipFile = (name) => path.join("public", "film", `${name}.mp4`);
const reelFile = (name) => path.join("public", "film", `${name}.reel`);
for (const file of [pictureFile("x"), clipFile("x")]) mkdirSync(path.join(root, path.dirname(file)), { recursive: true });

const record = existsSync(path.join(root, RECORD)) ? readJson(RECORD) : {};
const save = () => writeFileSync(path.join(root, RECORD), `${JSON.stringify(record, null, 2)}\n`);

const models = new Map();
function modelOf(name) {
  if (!models.has(name)) models.set(name, buildScene(name));
  return models.get(name);
}
/** Where the page puts the labels does not change a picture. The last digits of a sine are not the same on every computer. */
const sceneKey = (value) =>
  keyOf(JSON.stringify(value, (key, inner) => (key === "spots" ? undefined : typeof inner === "number" ? Number(inner.toPrecision(6)) : inner)));

let renderer;
const draw = async (...picture) => (renderer ??= await openRenderer()).draw(...picture);
/** Another seed for every picture of a clip, so that what is left of the noise does not stand still. */
const seedOf = (frame) => 1 + frame * 7919;

/** Renders one file, if it is asked for, missing or made from something else than now. */
async function make(files, name, file, key, render) {
  const known = existsSync(path.join(root, file)) && files[name] === key;
  if (known && !wanted.includes(name.replace(/-(wide|narrow)-(dark|light)$/, ""))) return;
  const start = Date.now();
  await render(path.join(root, file));
  files[name] = key;
  save();
  console.log(`  ${file.replaceAll("\\", "/")}: ${Math.round(statSync(path.join(root, file)).size / 1024)} KB, ${Math.round((Date.now() - start) / 1000)} s`);
}

/** Every picture of a film, with its scene at a time from 0 to 1. */
function* picturesOf(name) {
  const { model, sizes } = films[name];
  for (const [layout, size] of Object.entries(sizes)) {
    for (const palette of palettes) {
      const at = (time, [width, height] = size) => shots[name](modelOf(model), palette, width / height, time);
      yield { name: `${name}-${layout}-${palette}`, layout, palette, size, at };
    }
  }
}

const recordOf = (name) => (record[name] ??= { data: "", pictures: {}, clips: {} });
/** Only when all files of a film are there, so that a run that was stopped half way does not count as done. */
const finish = (name) => (recordOf(name).data = dataKey(name, readJson));

async function renderPictures(name) {
  const model = modelOf(films[name].model);
  const { samples } = films[name];
  for (const picture of picturesOf(name)) {
    const scene = picture.at(0);
    const { size } = picture;
    await make(recordOf(name).pictures, picture.name, pictureFile(picture.name), sceneKey([program, model.shapes, scene, size, samples]), async (file) => {
      await writeStill(file, size, await draw(model, scene, { size, samples, seed: seedOf(0) }));
    });
  }
}

async function renderClips(name) {
  const model = modelOf(films[name].model);
  const { frames, ...layouts } = films[name].clip;
  for (const picture of picturesOf(name)) {
    const { size, [picture.palette]: settings } = layouts[picture.layout];
    const { samples, quality } = settings;
    const scenes = [picture.at(0, size), picture.at(1, size)];
    await make(recordOf(name).clips, picture.name, clipFile(picture.name), sceneKey([program, model.shapes, scenes, size, frames, settings]), async (file) => {
      const film = openClip(file, size, { frames, quality });
      for (let frame = 0; frame < frames; frame++) {
        await film.add(await draw(model, picture.at(frame / (frames - 1), size), { size, samples, seed: seedOf(frame) }));
        if (frame % 24 === 23) console.log(`  ${picture.name}: picture ${frame + 1} of ${frames}`);
      }
      await film.close();
    });
  }
}

async function renderReels(name) {
  const model = modelOf(films[name].model);
  for (const picture of picturesOf(name)) {
    const { size } = picture;
    const settings = films[name].reel[picture.layout];
    const { frames, samples } = settings;
    const scenes = [0, 0.2, 0.4, 0.6, 0.8, 1].map((time) => picture.at(time));
    await make((recordOf(name).reels ??= {}), picture.name, reelFile(picture.name), sceneKey([program, model.shapes, scenes, size, settings]), async (file) => {
      const reel = openReel(file, size, settings);
      for (let frame = 0; frame < frames; frame++) {
        await reel.add(await draw(model, picture.at(frame / (frames - 1)), { size, samples, seed: seedOf(frame) }));
        if (frame % 24 === 23) console.log(`  ${picture.name}: picture ${frame + 1} of ${frames}`);
      }
      await reel.close();
    });
  }
}

/** The pictures as the page imports them, and where its labels stand at the start and at the end of a clip. */
function writeIndex() {
  const variable = (name) => name.replace(/-(\w)/g, (_, letter) => letter.toUpperCase());
  const all = Object.keys(films).flatMap((name) => [...picturesOf(name)]);
  const pictureOf = ({ name, palette, size: [width, height], at }, { clip, reel }) => {
    const [start, end] = [0, 1].map((time) => {
      const { camera, spots = {} } = at(time);
      return Object.fromEntries(Object.entries(spots).map(([label, point]) => [label, spot(camera, width / height, point)]));
    });
    const spots = Object.keys(start).map((label) => `${label}: ${JSON.stringify([start[label], end[label]])}`);
    const parts = [`src: ${variable(name)}.src`, `spots: {${spots.length > 0 ? ` ${spots.join(", ")} ` : ""}}`, ...(clip ? [`clip: "/film/${name}.mp4"`] : []), ...(reel ? [`reel: "/film/${name}.reel"`] : [])];
    return `      ${palette}: { ${parts.join(", ")} },`;
  };
  const filmOf = (name) => {
    const { sizes } = films[name];
    const pictures = [...picturesOf(name)];
    const layouts = Object.entries(sizes).map(
      ([layout, size]) =>
        `    ${layout}: {\n      size: ${JSON.stringify(size)},\n${pictures.filter((picture) => picture.layout === layout).map((picture) => pictureOf(picture, films[name])).join("\n")}\n    },`,
    );
    return `  ${/^\w+$/.test(name) ? name : JSON.stringify(name)}: {\n${layouts.join("\n")}\n  },`;
  };
  writeFileSync(
    path.join(root, "components", "Film", "pictures", "index.ts"),
    `// Written by scripts/film/film.mjs. Do not edit.
import type { FilmPictures } from "../types";
${all.map(({ name }) => `import ${variable(name)} from "./${name}.webp";`).sort().join("\n")}

export const films = {
${Object.keys(films).map(filmOf).join("\n")}
} satisfies Record<string, FilmPictures>;
`,
  );
}

const names = wanted.length > 0 ? wanted : Object.keys(films);
try {
  for (const name of names) {
    await renderPictures(name);
    if (!films[name].clip && !films[name].reel) finish(name);
  }
  if (Object.keys(films).every((name) => [...picturesOf(name)].every((picture) => existsSync(path.join(root, pictureFile(picture.name)))))) writeIndex();
  for (const name of names.filter((candidate) => films[candidate].clip)) {
    await renderClips(name);
    finish(name);
  }
  for (const name of names.filter((candidate) => films[candidate].reel)) {
    await renderReels(name);
    finish(name);
  }
} finally {
  await renderer?.close();
  save();
}
console.log(renderer ? "The pictures are up to date." : "Nothing to render: every picture is up to date.");
