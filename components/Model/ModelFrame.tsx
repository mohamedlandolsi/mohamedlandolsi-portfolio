"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type CSSProperties, type ReactNode } from "react";
import type { Sizes } from "@/lib/three/layout";
import type { ModelSpec } from "@/lib/three/types";
import { loadsOnRequest, mountModel, type MountedModel } from "./loader";

const never = () => () => {};

interface Props {
  /** Name of the figure, for the parts page and the still pictures. */
  name: string;
  spec: ModelSpec;
  sizes: Sizes;
  alt: string;
  note: string;
  /** The printed names as text, from the server. */
  names: ReactNode;
  className: string;
  /** The shape of the picture and the size of its printed text, for both layouts. */
  style: CSSProperties;
  replay?: boolean;
  travels?: boolean;
  /** The still pictures and the labels, from the server. */
  children: ReactNode;
}

/**
 * The part of a model that needs the browser: an empty canvas over the still picture, which the loader
 * fills once three.js has arrived, and the buttons. The description covers the picture and its labels.
 */
export function ModelFrame({ name, spec, sizes, alt, note, names, className, style, replay = false, travels, children }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const mounted = useRef<MountedModel>(null);
  const [live, setLive] = useState(false);
  const [asked, setAsked] = useState(false);
  const onRequest = useSyncExternalStore(never, loadsOnRequest, () => false);

  useEffect(() => {
    if (!box.current) return;
    const model = mountModel(box.current, spec, sizes, setLive);
    mounted.current = model;
    return () => model.release();
  }, [spec, sizes]);

  function show() {
    setAsked(true);
    mounted.current?.load();
  }

  return (
    <figure className="model-figure" style={style}>
      <div ref={box} className={`model ${className}`} role="img" aria-label={alt} data-figure={name} data-travels={travels || undefined}>
        <canvas />
        {children}
      </div>
      {onRequest && !live && (
        <button type="button" className="model-button model-show" onClick={show} disabled={asked}>
          Show in 3D
        </button>
      )}
      <figcaption>
        <div className="model-note">
          <span>{note}</span>
          {replay && (
            <button type="button" className="model-button model-replay" data-ready={live || undefined} onClick={() => mounted.current?.replay()}>
              Run it again
            </button>
          )}
        </div>
        {names}
      </figcaption>
    </figure>
  );
}
