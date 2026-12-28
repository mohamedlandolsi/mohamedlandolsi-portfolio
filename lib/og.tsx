import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { cacheLife } from "next/cache";
import { ImageResponse } from "next/og";
import sharp from "sharp";
import { getProfile, getProject } from "@/lib/content";

// The link previews, drawn at build time by next/og in the dark palette: the words on the left, and on the right the picture that
// the page behind the link opens with. next/og cannot read the custom properties of app/globals.css, so the colors are repeated
// here. It leaves out WebP files without an error, so sharp puts ground and picture into one PNG first.

export const ogSize = { width: 1200, height: 630 };
export const ogContentType = "image/png";

const color = { bg: "#040608", text: "#eff4f7", dim: "#a9b5bf" };

/** From the edges of the card to the words, and to a model on its right side. */
const MARGIN = 64;
/** The part of the card that belongs to a model. The words end before it. */
const MODEL = { left: 584, width: ogSize.width - 584 - 40, height: 470 };

/** A rendered picture (components/Film) or the still of a model (components/Model), by its name. */
export type OgPicture = { film: string } | { model: string };

/** The picture a case study opens with. */
export function coverPicture(slug: string): OgPicture | undefined {
  const { cover } = getProject(slug);
  if (cover?.film) return { film: cover.film };
  return cover?.model ? { model: cover.model } : undefined;
}

/** A rendered picture is as high as the card and stands at its right edge. Its left side goes over into the ground. */
async function filmLayers(name: string) {
  const { data, info } = await sharp(await readFile(join(process.cwd(), "components/Film/pictures", `${name}-wide-dark.webp`)))
    .resize({ height: ogSize.height })
    .toBuffer({ resolveWithObject: true });
  const fade = `<svg xmlns="http://www.w3.org/2000/svg" width="${ogSize.width}" height="${ogSize.height}"><linearGradient id="f"><stop offset=".34" stop-color="${color.bg}"/><stop offset=".64" stop-color="${color.bg}" stop-opacity="0"/></linearGradient><rect width="100%" height="100%" fill="url(#f)"/></svg>`;
  return [
    { input: data, left: ogSize.width - info.width, top: 0 },
    { input: Buffer.from(fade), left: 0, top: 0 },
  ];
}

/** A model stands on the ground of the pages (ADR P-25), without the empty space around it. */
async function modelLayers(name?: string) {
  const plates = (await readFile(join(process.cwd(), "app/ground-dark.svg"), "utf8")).replace('width="100%"', `width="${ogSize.width}"`);
  const ground = { input: await sharp(Buffer.from(plates)).extract({ left: 0, top: 105, ...ogSize }).toBuffer(), left: 0, top: 0 };
  if (!name) return [ground];
  const { data, info } = await sharp(await readFile(join(process.cwd(), "components/Model/stills", `${name}-wide-dark.webp`)))
    .trim({ threshold: 40 })
    .resize({ width: MODEL.width, height: MODEL.height, fit: "inside" })
    .toBuffer({ resolveWithObject: true });
  const left = MODEL.left + Math.round((MODEL.width - info.width) / 2);
  return [ground, { input: data, left, top: Math.round((ogSize.height - info.height) / 2) }];
}

// Reading files is uncached I/O, which would make every card render on request. Cached, the cards are prerendered like the pages.
async function drawGround(picture?: OgPicture): Promise<string> {
  "use cache";
  cacheLife("max");
  const layers = picture && "film" in picture ? await filmLayers(picture.film) : await modelLayers(picture?.model);
  const png = await sharp({ create: { ...ogSize, channels: 3, background: color.bg } })
    .composite(layers)
    .png()
    .toBuffer();
  return `data:image/png;base64,${png.toString("base64")}`;
}

/** Geist without its kerning. next/og measures a word without it and draws it with it, which leaves uneven gaps between words. */
async function loadFont() {
  "use cache";
  cacheLife("max");
  const file = await readFile(join(process.cwd(), "assets/fonts/Geist-Regular.ttf"));
  // The list of tables starts after 12 bytes, with 16 bytes for each. A table with another name is not found.
  const kerning = file.indexOf("GPOS", 12, "latin1");
  if (kerning < 0 || kerning >= 12 + file.readUInt16BE(4) * 16) throw new Error("Geist-Regular.ttf has no kerning table (GPOS)");
  file.write("none", kerning, "latin1");
  // A Node Buffer would come out of the cache as JSON, so the file is copied into a plain ArrayBuffer.
  return new Uint8Array(file).buffer;
}

interface Card {
  title: string;
  /** What kind of page it is, beside the name, where the title does not say it. */
  kind?: string;
  text: string;
  picture?: OgPicture;
}

export async function ogCard({ title, kind, text, picture }: Card) {
  const { name } = getProfile();
  const [ground, geist] = await Promise.all([drawGround(picture), loadFont()]);
  // The headline of the home page is a sentence. Beside a rendered picture there is a little more room than beside a model.
  const long = title.length > 40;
  const width = !picture ? 860 : long ? 560 : MODEL.left - MARGIN - 24;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: `52px ${MARGIN}px 58px`,
          backgroundColor: color.bg,
          backgroundImage: `url(${ground})`,
          color: color.text,
          fontSize: 28,
          letterSpacing: "-0.012em",
        }}
      >
        <div style={{ display: "flex", gap: 22 }}>
          <span>{name}</span>
          {kind && <span style={{ color: color.dim }}>{kind}</span>}
        </div>

        <div style={{ display: "flex", flexDirection: "column", width }}>
          <div style={{ fontSize: long ? 58 : 80, lineHeight: long ? 1.04 : 0.98, letterSpacing: "-0.05em" }}>{title}</div>
          <div style={{ marginTop: 26, fontSize: 29, lineHeight: 1.36, color: color.dim, textWrap: "pretty" }}>{text}</div>
        </div>
      </div>
    ),
    { ...ogSize, fonts: [{ name: "Geist", data: geist, weight: 400, style: "normal" }] },
  );
}
