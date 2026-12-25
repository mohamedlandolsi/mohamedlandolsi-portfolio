// Runs the renderer (page/) in a browser without a window, because WebGPU is the easiest way to a graphics
// card. A small server on this computer gives the page its files and takes the finished pictures.

import { readFileSync, readdirSync } from "node:fs";
import { createServer } from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { openBrowser, wait } from "../browser.mjs";

const folder = path.dirname(fileURLToPath(import.meta.url));
const files = ["vector.mjs", ...readdirSync(path.join(folder, "page")).map((file) => `page/${file}`)];
const read = (file) => readFileSync(path.join(folder, file), "utf8");
const types = { ".mjs": "text/javascript", ".wgsl": "text/plain" };
const page = '<!doctype html><title>Film</title><script type="module" src="/page/stage.mjs"></script>';

/** How a picture is made, without comments and spaces. It is outdated when this changes. */
export const program = [...files, "encode.mjs"].map((file) => read(file).replace(/\/\*[\s\S]*?\*\/|\/\/.*/g, "").replace(/\s+/g, " ")).join("\n");

export async function openRenderer() {
  let model;
  let take;
  const server = createServer(async (request, response) => {
    const answer = (type, content) => response.writeHead(200, { "Content-Type": type }).end(content);
    const { method, url } = request;
    if (method === "POST") {
      const pieces = [];
      for await (const piece of request) pieces.push(piece);
      take(Buffer.concat(pieces));
      answer("text/plain", "");
    } else if (url === "/") answer("text/html", page);
    else if (url === `/shapes/${model?.name}`) answer("application/json", JSON.stringify(model.shapes));
    else if (files.includes(url.slice(1))) answer(types[path.extname(url)], read(url.slice(1)));
    else response.writeHead(404).end();
  });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));

  const browser = await openBrowser("film-browser", ["--enable-unsafe-webgpu", "--enable-gpu", "--ignore-gpu-blocklist"]);
  const problems = [];
  browser.on("Runtime.exceptionThrown", ({ exceptionDetails: { text, exception } }) => problems.push(exception?.description ?? text));
  browser.on("Runtime.consoleAPICalled", ({ type, args }) => {
    if (type === "error") problems.push(args.map(({ value, description }) => value ?? description).join(" "));
  });
  const stopOnProblems = () => {
    if (problems.length > 0) throw new Error(`The renderer reports:\n${problems.join("\n")}`);
  };
  const close = async () => {
    await browser.close();
    server.close();
    server.closeAllConnections();
  };

  try {
    await browser.send("Runtime.enable");
    await browser.send("Page.enable");
    await browser.send("Page.navigate", { url: `http://127.0.0.1:${server.address().port}/` });
    for (let tries = 0; !(await browser.run("Boolean(window.draw)")); tries++) {
      stopOnProblems();
      if (tries > 600) throw new Error("The renderer did not start within a minute");
      await wait(100);
    }
  } catch (error) {
    await close();
    throw error;
  }

  return {
    /** One picture of a scene (shots.mjs) as raw pixels, for encode.mjs. */
    async draw(nextModel, scene, { size: [width, height], samples, seed }) {
      model = nextModel;
      const picture = new Promise((resolve) => (take = resolve));
      await browser.run(`window.draw(${JSON.stringify({ model: model.name, scene, width, height, samples, seed })})`);
      stopOnProblems();
      return picture;
    },
    close,
  };
}
