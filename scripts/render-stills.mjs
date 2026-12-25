// Draws the still picture of every 3D model: in both palettes, and in the wide and the narrow layout.
//
//   npm run dev       leave it running in another terminal
//   npm run stills    or: npm run stills -- http://localhost:3001
//
// The pictures come from the models' own code: a headless Chrome or Edge opens /parts, and the page draws
// each model at rest and says where its labels stand. Everything goes to components/Model/stills/. Run it
// after a change in lib/three/, in components/Model/ or in the data of a model. A build stops when a
// picture does not show the current data.

import { writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { openBrowser, wait } from "./browser.mjs";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const site = process.argv[2] ?? "http://localhost:3000";
const target = path.join(root, "components", "Model", "stills");

/** Pixels per CSS pixel. Small pictures are also shown larger, and on phones, which have denser screens. */
const density = (width) => (width > 900 ? 1.5 : 2);

const { send, run, close } = await openBrowser("stills-browser");
const stills = {};
const files = [];
try {
  await send("Page.enable");
  const { errorText } = await send("Page.navigate", { url: `${site}/parts` });
  if (errorText) throw new Error(`${site}/parts did not open (${errorText}). Is the dev server running?`);
  for (let tries = 0; !(await run("Boolean(window.stills)")); tries++) {
    if (tries > 300) throw new Error(`${site}/parts is not the page with the models. It exists under "npm run dev" only`);
    await wait(100);
  }
  const orders = await run("window.stills.orders");
  for (const palette of ["dark", "light"]) {
    await send("Emulation.setEmulatedMedia", {
      features: [{ name: "prefers-color-scheme", value: palette }, { name: "prefers-reduced-motion", value: "reduce" }],
    });
    for (const layout of ["wide", "narrow"]) {
      for (const { name, key, sizes } of orders) {
        const [width, height] = sizes[layout];
        await send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 900, deviceScaleFactor: density(width), mobile: false });
        const { image, labels, leads } = await run(`window.stills.draw(${JSON.stringify(name)}, ${width}, ${height})`);
        const [type, data] = image.split(",");
        if (type !== "data:image/webp;base64") throw new Error("This browser cannot write WebP pictures");
        const picture = Buffer.from(data, "base64");
        files.push({ name: `${name}-${layout}-${palette}`, picture });
        const still = (stills[name] ??= { key });
        still[layout] = { ...still[layout], labels, leads };
        console.log(`  ${name}, ${layout}, ${palette}: ${Math.round(picture.length / 1024)} KB`);
      }
    }
  }
} finally {
  await close();
}

for (const { name, picture } of files) writeFileSync(path.join(target, `${name}.webp`), picture);
const variable = (name) => name.replace(/-(\w)/g, (_, letter) => letter.toUpperCase());
const entry = ([name, { key, ...layouts }]) => {
  const pictures = Object.entries(layouts).map(
    ([layout, { labels, leads }]) =>
      `    ${layout}: { dark: ${variable(`${name}-${layout}-dark`)}.src, light: ${variable(`${name}-${layout}-light`)}.src, labels: ${JSON.stringify(labels)}, leads: ${JSON.stringify(leads)} },`,
  );
  return `  ${JSON.stringify(name)}: {\n    key: ${JSON.stringify(key)},\n${pictures.join("\n")}\n  },`;
};
writeFileSync(
  path.join(target, "index.ts"),
  `// Written by scripts/render-stills.mjs. Do not edit.
import type { Still } from "../types";
${files.map(({ name }) => `import ${variable(name)} from "./${name}.webp";`).sort().join("\n")}

export const stills: Partial<Record<string, Still>> = {
${Object.entries(stills).map(entry).join("\n")}
};
`,
);
const total = files.reduce((sum, { picture }) => sum + picture.length, 0);
console.log(`Wrote ${files.length} pictures (${Math.round(total / 1024)} KB) and components/Model/stills/index.ts`);
