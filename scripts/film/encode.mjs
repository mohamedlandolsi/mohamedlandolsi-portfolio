// Writes pictures and clips with ffmpeg, which has to be installed (https://ffmpeg.org). Pixels come as
// red, green, blue and alpha with 16 bits each.

import { spawn } from "node:child_process";

const FRAME_RATE = 24;

function ffmpeg([width, height], args) {
  const pixels = ["-f", "rawvideo", "-pix_fmt", "rgba64le", "-s", `${width}x${height}`, "-r", String(FRAME_RATE), "-i", "-"];
  const child = spawn("ffmpeg", ["-y", "-loglevel", "error", ...pixels, ...args], { stdio: ["pipe", "inherit", "inherit"] });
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

/**
 * A clip runs to its last picture and back, so that its end meets its start. Every picture is mixed with its
 * neighbours, which takes out the last noise. The dark parts get more bits, because bands show there first.
 */
export function openClip(file, size, { frames, quality }) {
  const { input, done } = ffmpeg(size, [
    "-filter_complex",
    [
      "[0]tmix=frames=3:weights='1 2 1',scale=out_color_matrix=bt709:out_range=tv,format=yuv420p,split[there][copy]",
      `[copy]trim=start_frame=1:end_frame=${frames - 1},setpts=PTS-STARTPTS,reverse[back]`,
      "[there][back]concat=n=2:v=1",
    ].join(";"),
    ...["-c:v", "libx264", "-profile:v", "high", "-preset", "slow", "-crf", String(quality), "-x264-params", "aq-mode=3:aq-strength=1.1"],
    ...["-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-movflags", "+faststart", "-an", file],
  ]);
  return {
    add: (pixels) => (input.write(pixels) ? undefined : Promise.race([new Promise((resolve) => input.once("drain", resolve)), done])),
    close: () => {
      input.end();
      return done;
    },
  };
}
