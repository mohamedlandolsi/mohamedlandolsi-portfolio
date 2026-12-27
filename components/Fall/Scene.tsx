"use client";

import { useEffect, useLayoutEffect, useRef, type ReactNode } from "react";
import { getPalette, mayMove, onMediaChange } from "@/components/Film/media";
import type { Moves } from "@/components/Film/types";
import { TALL } from "./layout";
import { createPlayer, readReel } from "./reel";

/** The camera follows the scroll position with this delay in milliseconds, so the steps of a mouse wheel become one movement. */
const DELAY = 90;

interface Props {
  reels: Moves;
  /** The still, which is the first picture of every reel. */
  picture: ReactNode;
  /** The steps, from the server: `data-start` says from where on each one shows. */
  children: ReactNode;
}

/**
 * The one scene of the site that follows the scroll position. The page keeps its normal scroll: the stage stays in the window
 * for a few screens, and a canvas shows the picture that belongs to the place the reader has come to. The pictures are requested
 * when the scene is one screen away. Without them, or without motion, the still stands there with the number of those that pass (fall.css).
 */
export function Scene({ reels, picture, children }: Props) {
  const place = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  // On a page that Next.js opened, the script from the server did not run (Fall.tsx).
  useLayoutEffect(() => {
    if (mayMove()) document.documentElement.dataset.scene = "";
  }, []);

  useEffect(() => {
    const [scene, screen] = [place.current, canvas.current];
    const stage = screen?.parentElement;
    if (!scene || !screen || !stage) return;
    const { dataset } = document.documentElement;
    const steps = [...stage.querySelectorAll<HTMLElement>("[data-start]")];
    let player: ReturnType<typeof createPlayer> | undefined;
    let request = new AbortController();
    let near = false;
    let at = 0;
    let before = 0;
    let frame = 0;

    /** How far the stage has come in its place, from 0 to 1. */
    const goal = () => {
      const [outer, inner] = [scene.getBoundingClientRect(), stage.getBoundingClientRect()];
      const room = outer.height - inner.height;
      return room > 1 ? Math.min(1, Math.max(0, (inner.top - outer.top) / room)) : 0;
    };
    const show = () => {
      const now = steps.findLast((step) => at >= Number(step.dataset.start));
      for (const step of steps) step.toggleAttribute("data-now", step === now);
      player?.show(at);
    };
    const follow = (time: number) => {
      const wanted = player?.settle(goal()) ?? goal();
      at += (wanted - at) * (1 - Math.exp((before - time) / DELAY));
      if (Math.abs(wanted - at) < 0.0003) at = wanted;
      before = time;
      show();
      frame = at === wanted ? 0 : requestAnimationFrame(follow);
    };
    const move = () => {
      if (!near || frame) return;
      before = performance.now();
      frame = requestAnimationFrame(follow);
    };

    const stop = () => {
      request.abort();
      player?.close();
      player = undefined;
    };
    /** There is nothing to show, for example in a browser without AVIF. The scene gets as short as its still. */
    const giveUp = () => {
      if (player?.isEmpty()) delete dataset.scene;
    };
    const load = () => {
      stop();
      at = goal();
      // The first picture is the still, so at the start of the scene there is no other one to keep.
      if (at === 0 || !mayMove()) delete screen.dataset.running;
      if (near && mayMove() && dataset.scene !== undefined) {
        request = new AbortController();
        const own = (player = createPlayer(screen, giveUp));
        readReel(reels[window.matchMedia(TALL).matches ? "narrow" : "wide"][getPalette()], request.signal, own.add).catch(({ name }: Error) => {
          if (name !== "AbortError") giveUp();
        });
      }
      show();
    };

    const sight = new IntersectionObserver(
      ([{ isIntersecting }]) => {
        near = isIntersecting;
        if (!near) player?.rest();
        else if (player) move();
        else load();
      },
      { rootMargin: "100% 0px" },
    );
    sight.observe(scene);
    const endMedia = onMediaChange([TALL], load);
    window.addEventListener("scroll", move, { passive: true });
    window.addEventListener("resize", move);
    return () => {
      stop();
      sight.disconnect();
      endMedia();
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", move);
      window.removeEventListener("resize", move);
    };
  }, [reels]);

  return (
    <div ref={place} className="fall">
      <div className="fall-stage">
        {picture}
        <canvas ref={canvas} aria-hidden="true" />
        {children}
      </div>
    </div>
  );
}
