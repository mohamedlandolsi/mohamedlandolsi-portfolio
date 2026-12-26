"use client";

import { useEffect, useRef, useState } from "react";
import { NARROW } from "./layout";
import type { Clips } from "./types";

/** The curve of the camera (`ease` in scripts/film/shots.mjs), so that the labels travel with it. */
const ease = (time: number) => time * time * time * (time * (time * 6 - 15) + 10);

const media = (query: string) => window.matchMedia(query);

/** A browser may refuse, for example on an iPhone that saves power. */
const play = (clip: HTMLVideoElement, refused: () => void) =>
  clip.play().catch(({ name }: DOMException) => {
    if (name === "NotAllowedError") refused();
  });

/** The clip for this screen. None for readers who want less motion or less data, and none where the labels could not follow it. */
function choose(clips: Clips) {
  const { connection } = navigator as Navigator & { connection?: { saveData?: boolean } };
  const { theme } = document.documentElement.dataset;
  if (media("(prefers-reduced-motion: reduce)").matches || connection?.saveData || !("requestVideoFrameCallback" in HTMLVideoElement.prototype)) return "";
  const palette = theme === "light" || (!theme && media("(prefers-color-scheme: light)").matches) ? "light" : "dark";
  return clips[media(NARROW).matches ? "narrow" : "wide"][palette];
}

/**
 * Moves the picture of a first screen (ADR P-23). Nothing is requested before the page has loaded. The clip lies over its own
 * first picture and shows only once it really runs, so a browser that refuses to play it leaves the still, and the button
 * offers to play it. It rests out of sight and when the reader pauses it.
 */
export function FilmClip({ clips }: { clips: Clips }) {
  const video = useRef<HTMLVideoElement>(null);
  const [src, setSrc] = useState("");
  const [running, setRunning] = useState("");
  const [held, setHeld] = useState(false);

  useEffect(() => {
    const queries = [NARROW, "(prefers-color-scheme: light)", "(prefers-reduced-motion: reduce)"].map(media);
    const update = () => setSrc(choose(clips));
    const palette = new MutationObserver(update);
    let timer = 0;
    const start = () => {
      timer = window.setTimeout(() => {
        update();
        palette.observe(document.documentElement, { attributeFilter: ["data-theme"] });
        for (const query of queries) query.addEventListener("change", update);
      }, 200);
    };
    if (document.readyState === "complete") start();
    else window.addEventListener("load", start, { once: true });
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("load", start);
      palette.disconnect();
      for (const query of queries) query.removeEventListener("change", update);
    };
  }, [clips]);

  useEffect(() => {
    const clip = video.current;
    if (!clip) return;
    const sight = new IntersectionObserver(([{ isIntersecting }]) => {
      if (isIntersecting && !held) play(clip, () => setHeld(true));
      else clip.pause();
    });
    sight.observe(clip);
    return () => sight.disconnect();
  }, [src, held]);

  // Every picture of the clip says where the camera is. It runs to its last picture and back.
  useEffect(() => {
    const clip = video.current;
    const film = clip?.closest<HTMLElement>(".film");
    if (!clip || !film) return;
    let request = 0;
    const follow: VideoFrameRequestCallback = (_, { mediaTime }) => {
      setRunning(src);
      film.style.setProperty("--u", ease(1 - Math.abs((2 * mediaTime) / clip.duration - 1)).toFixed(4));
      request = clip.requestVideoFrameCallback(follow);
    };
    request = clip.requestVideoFrameCallback(follow);
    return () => {
      clip.cancelVideoFrameCallback(request);
      film.style.removeProperty("--u");
    };
  }, [src]);

  if (!src) return null;
  return (
    <>
      <video key={src} ref={video} className="film-clip" src={src} data-running={running === src || undefined} muted loop playsInline preload="auto" tabIndex={-1} aria-hidden="true" />
      {(running === src || held) && (
        <button
          type="button"
          className="film-button"
          data-held={held || undefined}
          onClick={() => {
            setHeld(!held);
            if (held && video.current) play(video.current, () => setHeld(true));
          }}
        >
          {held ? "Play film" : "Pause film"}
        </button>
      )}
    </>
  );
}
