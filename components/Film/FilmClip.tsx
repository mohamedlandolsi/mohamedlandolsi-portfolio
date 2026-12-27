"use client";

import { useEffect, useRef, useState } from "react";
import { NARROW } from "./layout";
import { getPalette, mayMove, onMediaChange } from "./media";
import type { Moves } from "./types";

/** The curve of the camera (`ease` in scripts/film/shots.mjs), so that the labels travel with it. */
const ease = (time: number) => time * time * time * (time * (time * 6 - 15) + 10);

/** A browser may refuse, for example on an iPhone that saves power. */
const play = (clip: HTMLVideoElement, refused: () => void) =>
  clip.play().catch(({ name }: DOMException) => {
    if (name === "NotAllowedError") refused();
  });

/** The clip for this screen. None for readers who want less motion or less data, and none where the labels could not follow it. */
function choose(clips: Moves) {
  if (!mayMove() || !("requestVideoFrameCallback" in HTMLVideoElement.prototype)) return "";
  return clips[window.matchMedia(NARROW).matches ? "narrow" : "wide"][getPalette()];
}

/**
 * Moves the picture of a first screen (ADR P-23). Nothing is requested before the page has loaded. The clip lies over its own
 * first picture and shows only once it really runs, so a browser that refuses to play it leaves the still, and the button
 * offers to play it. It rests out of sight and when the reader pauses it.
 */
export function FilmClip({ clips }: { clips: Moves }) {
  const video = useRef<HTMLVideoElement>(null);
  const [src, setSrc] = useState("");
  const [running, setRunning] = useState("");
  const [held, setHeld] = useState(false);

  useEffect(() => {
    const update = () => setSrc(choose(clips));
    let end = () => {};
    let timer = 0;
    const start = () => {
      timer = window.setTimeout(() => {
        update();
        end = onMediaChange([NARROW], update);
      }, 200);
    };
    if (document.readyState === "complete") start();
    else window.addEventListener("load", start, { once: true });
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("load", start);
      end();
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
