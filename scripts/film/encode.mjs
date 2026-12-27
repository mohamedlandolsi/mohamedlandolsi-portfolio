// Writes pictures and clips with ffmpeg, which has to be installed (https://ffmpeg.org). Pixels come as
// red, green, blue and alpha with 16 bits each.

import { spawn } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

const FRAME_RATE = 24;

function ffmpeg([width, height], args) {
  const pixels = ["-f", "rawvideo", "-pix_fmt", "rgba64le", "-s", `${width}x${height}`, "-r", String(FRAME_RATE), "-i", "-"];
  // The AV1 encoder writes a report of its own, unless it is told not to.
  const env = { ...process.env, SVT_LOG: "1" };
  const child = spawn("ffmpeg", ["-y", "-loglevel", "error", ...pixels, ...args], { stdio: ["pipe", "inherit", "inherit"], env });
  const done = new Promise((resolve, reject) => {
    child.on("error", ({ message }) => reject(new Error(`ffmpeg did not start (${message}). Is it installed?`)));
    child.on("close", (code) => (code === 0 ? resolve() : reject(new Error(`ffmpeg stopped with code ${code}`))));
  });
  // When ffmpeg stops early, `done` says why. The broken pipe says nothing more.
  child.stdin.on("error", () => {});
  done.catch(() => {});
  return { input: child.stdin, done };
}

export async function writeStill(file, size, pixels) {
  const { input, done } = ffmpeg(size, ["-frames:v", "1", "-c:v", "libwebp", "-quality", "82", "-compression_level", "5", file]);
  input.end(pixels);
  await done;
}

/** The pictures of a reel in the order of its file: first every 16th, then those half way between two, and so on. */
export function reelOrder(frames) {
  const order = [];
  for (let step = 16; step >= 1; step /= 2) for (let frame = 0; frame < frames; frame += step) if (!order.includes(frame)) order.push(frame);
  return order;
}

/**
 * A reel is one file with every picture as an AVIF of its own. At its start stand whole numbers with 32 bits each: how many
 * pictures there are, then the number and the length of each, in the order of the file (components/Fall/reel.ts reads it).
 */
export function openReel(file, size, { frames, quality }) {
  const folder = mkdtempSync(path.join(tmpdir(), "reel-"));
  const picture = (frame) => path.join(folder, `${frame}.avif`);
  const work = [];
  return {
    async add(pixels) {
      const { input, done } = ffmpeg(size, [
        ...["-vf", "scale=out_color_matrix=bt709:out_range=pc,format=yuv420p", "-frames:v", "1", "-c:v", "libsvtav1", "-crf", String(quality), "-preset", "4"],
        ...["-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "iec61966-2-1", "-color_range", "pc", picture(work.length)],
      ]);
      input.end(pixels);
      work.push(done);
      if (work.length > 3) await work[work.length - 4];
    },
    async close() {
      await Promise.all(work);
      const pictures = reelOrder(frames).map((frame) => [frame, readFileSync(picture(frame))]);
      const head = new Uint32Array([frames, ...pictures.flatMap(([frame, { length }]) => [frame, length])]);
      writeFileSync(file, Buffer.concat([Buffer.from(head.buffer), ...pictures.map(([, content]) => content)]));
      rmSync(folder, { recursive: true });
    },
  };
}

/**
 * A clip runs to its last picture and back, so that its end meets its start. Every picture is mixed with its two
 * neighbours, which takes out the last noise. At both ends the clip turns round, so there the one neighbour counts
 * twice: it goes in before the first picture and after the last one. The dark parts get more bits, because bands
 * show there first.
 */
export function openClip(file, size, { frames, quality }) {
  const { input, done } = ffmpeg(size, [
    "-filter_complex",
    [
      "[0]tmix=frames=3:weights='1 2 1',trim=start_frame=2,setpts=PTS-STARTPTS,scale=out_color_matrix=bt709:out_range=tv,format=yuv420p,split[there][copy]",
      `[copy]trim=start_frame=1:end_frame=${frames - 1},setpts=PTS-STARTPTS,reverse[back]`,
      "[there][back]concat=n=2:v=1",
    ].join(";"),
    ...["-c:v", "libx264", "-profile:v", "high", "-preset", "slow", "-crf", String(quality), "-x264-params", "aq-mode=3:aq-strength=1.1"],
    ...["-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-movflags", "+faststart", "-an", file],
  ]);
  const write = (pixels) => (input.write(pixels) ? undefined : Promise.race([new Promise((resolve) => input.once("drain", resolve)), done]));
  let first, before, last;
  return {
    async add(pixels) {
      if (!first) {
        first = last = pixels;
        return;
      }
      if (!before) for (const picture of [pixels, first]) await write(picture);
      [before, last] = [last, pixels];
      await write(pixels);
    },
    async close() {
      await write(before);
      input.end();
      return done;
    },
  };
}
