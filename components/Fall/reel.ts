/** How many pictures are decoded at once, and how many stay decoded. A large one takes 6 MB. */
const AT_ONCE = 3;
const KEPT = 10;

/**
 * Reads a file of pictures (`openReel` in scripts/film/encode.mjs says how it is made) and hands out each one as soon as it is
 * there. The first ones are spread over the whole way, so the scene can start long before the file is complete.
 */
export async function readReel(src: string, signal: AbortSignal, add: (frame: number, picture: Blob, frames: number) => void): Promise<void> {
  const response = await fetch(src, { signal });
  if (!response.ok || !response.body) throw new Error(`${src} answers with ${response.status}`);
  const reader = response.body.getReader();
  let data = new Uint8Array(1 << 20);
  let size = 0;
  let head: Uint32Array | undefined;
  let next = 0;
  let start = 0;
  for (let part = await reader.read(); !part.done; part = await reader.read()) {
    if (size + part.value.length > data.length) {
      const larger = new Uint8Array(2 * (size + part.value.length));
      larger.set(data.subarray(0, size));
      data = larger;
    }
    data.set(part.value, size);
    size += part.value.length;
    if (!head && size >= 4) {
      const length = 4 + 8 * new Uint32Array(data.slice(0, 4).buffer)[0];
      if (size >= length) [head, start] = [new Uint32Array(data.slice(0, length).buffer), length];
    }
    while (head && next < head[0] && size >= start + head[2 + 2 * next]) {
      const end = start + head[2 + 2 * next];
      add(head[1 + 2 * next], new Blob([data.slice(start, end)], { type: "image/avif" }), head[0]);
      [start, next] = [end, next + 1];
    }
  }
}

/**
 * Shows a reel on a canvas. Between two pictures it draws both, one through the other, so a slow scroll is a movement and not a
 * row of steps. It decodes the pictures around that place, and while they are missing it draws the nearest one it has.
 */
export function createPlayer(canvas: HTMLCanvasElement, onFail: () => void) {
  const context = canvas.getContext("2d", { alpha: false });
  const files = new Map<number, Blob>();
  const pictures = new Map<number, ImageBitmap>();
  const working = new Set<number>();
  let last = 0;
  let place = 0;
  let wanted = 0;
  let heading = 1;
  let shown = "";
  let resting = false;
  let closed = false;

  const distance = (frame: number) => Math.abs(frame - wanted);
  const nearest = (frames: Iterable<number>) => [...frames].reduce((best, frame) => (distance(frame) < distance(best) ? frame : best), Number.POSITIVE_INFINITY);

  function empty() {
    for (const picture of pictures.values()) picture.close();
    pictures.clear();
  }

  function draw() {
    const exact = place * last;
    const [under, over] = [pictures.get(Math.floor(exact)), pictures.get(Math.ceil(exact))];
    const best = nearest(pictures.keys());
    const picture = under && over ? under : pictures.get(best);
    const strength = under && over ? exact % 1 : 0;
    const key = strength > 0 ? exact.toFixed(3) : String(under && over ? exact : best);
    if (!context || !picture || key === shown) return;
    if (canvas.width !== picture.width || canvas.height !== picture.height) [canvas.width, canvas.height] = [picture.width, picture.height];
    context.globalAlpha = 1;
    context.drawImage(picture, 0, 0);
    if (over && strength > 0) {
      context.globalAlpha = strength;
      context.drawImage(over, 0, 0);
    }
    canvas.dataset.running = "";
    shown = key;
  }

  /** First the picture for this place, then the next ones on the way of the reader, then the last one, for the way back. */
  function decode() {
    if (resting) return;
    for (const frame of [nearest(files.keys()), ...[1, 2, 3, 4, 5, -1].map((step) => wanted + step * heading)]) {
      const file = files.get(frame);
      if (!file || pictures.has(frame) || working.has(frame)) continue;
      if (working.size >= AT_ONCE) return;
      working.add(frame);
      createImageBitmap(file).then((picture) => {
        working.delete(frame);
        if (closed || resting) {
          picture.close();
          return;
        }
        pictures.set(frame, picture);
        if (pictures.size > KEPT) {
          const farthest = [...pictures.keys()].reduce((worst, other) => (distance(other) > distance(worst) ? other : worst));
          pictures.get(farthest)?.close();
          pictures.delete(farthest);
        }
        draw();
        decode();
      }, onFail);
    }
  }

  function go() {
    const next = Math.round(place * last);
    if (next !== wanted) heading = Math.sign(next - wanted);
    wanted = next;
    draw();
    decode();
  }

  return {
    add(frame: number, file: Blob, frames: number) {
      files.set(frame, file);
      last = frames - 1;
      if (working.size < AT_ONCE) go();
    },
    /** The place of the picture that is nearest to this one, so that the scene never rests between two. */
    settle: (to: number) => (last > 0 ? Math.round(to * last) / last : to),
    /** `to` is how far the reader has come, from 0 to 1. */
    show(to: number) {
      [place, resting] = [to, false];
      go();
    },
    /** The scene is far away: it keeps the files and the picture on the canvas, and gives the memory of the others back. */
    rest() {
      resting = true;
      empty();
    },
    isEmpty: () => shown === "",
    /** The last picture stays on the canvas, for the player that comes next. */
    close() {
      closed = true;
      empty();
      files.clear();
    },
  };
}
