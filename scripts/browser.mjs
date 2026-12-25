// Opens the installed Chrome or Edge without a window, for the scripts that draw pictures. It talks to the
// page over the DevTools protocol with Node's own WebSocket, so no package is needed for it.

import { spawn } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, rmSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const cache = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "node_modules", ".cache");

const browsers = [
  process.env.CHROME_PATH,
  ...[process.env.PROGRAMFILES, process.env["PROGRAMFILES(X86)"], process.env.LOCALAPPDATA].flatMap((folder) =>
    folder ? [path.join(folder, "Google/Chrome/Application/chrome.exe"), path.join(folder, "Microsoft/Edge/Application/msedge.exe")] : [],
  ),
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/usr/bin/google-chrome",
  "/usr/bin/chromium",
];

export const wait = (time) => new Promise((resolve) => setTimeout(resolve, time));

/**
 * `name` is the folder of the browser's profile in node_modules/.cache/, `flags` go to its command line.
 * The result: `send` calls a DevTools method, `run` evaluates an expression in the page and waits for its
 * promise, `on` listens to an event, `close` ends the browser.
 */
export async function openBrowser(name, flags = []) {
  const browser = browsers.find((file) => file && existsSync(file));
  if (!browser) throw new Error("No Chrome or Edge found. Set CHROME_PATH to one");
  const profile = path.join(cache, name);
  mkdirSync(profile, { recursive: true });
  const portFile = path.join(profile, "DevToolsActivePort");
  rmSync(portFile, { force: true });
  const child = spawn(
    browser,
    ["--headless=new", "--remote-debugging-port=0", `--user-data-dir=${profile}`, "--no-first-run", "--no-default-browser-check", "--hide-scrollbars", ...flags, "about:blank"],
    { stdio: "ignore" },
  );
  for (let tries = 0; !existsSync(portFile); tries++) {
    if (tries > 100) throw new Error(`${browser} did not start`);
    await wait(100);
  }
  await wait(100);
  const port = readFileSync(portFile, "utf8").split("\n")[0].trim();
  const pages = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
  const socket = new WebSocket(pages.find(({ type }) => type === "page").webSocketDebuggerUrl);
  await new Promise((resolve, reject) => {
    socket.onopen = resolve;
    socket.onerror = () => reject(new Error("The browser refused the connection"));
  });

  let last = 0;
  const waiting = new Map();
  const listeners = new Map();
  socket.onmessage = ({ data }) => {
    const { id, result, error, method, params } = JSON.parse(data);
    if (method) listeners.get(method)?.(params);
    if (!waiting.has(id)) return;
    const { resolve, reject } = waiting.get(id);
    waiting.delete(id);
    if (error) reject(new Error(error.message));
    else resolve(result);
  };
  // A browser that ends in the middle of the work must not leave the script waiting for ever.
  socket.onclose = () => {
    for (const { reject } of waiting.values()) reject(new Error("The browser has ended"));
    waiting.clear();
  };
  const send = (method, params = {}) =>
    new Promise((resolve, reject) => {
      const id = ++last;
      waiting.set(id, { resolve, reject });
      socket.send(JSON.stringify({ id, method, params }));
    });
  const run = async (expression) => {
    const { result, exceptionDetails } = await send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true });
    if (exceptionDetails) throw new Error(exceptionDetails.exception?.description ?? exceptionDetails.text);
    return result.value;
  };
  return { send, run, on: (method, listener) => listeners.set(method, listener), close: () => send("Browser.close").catch(() => child.kill()) };
}
