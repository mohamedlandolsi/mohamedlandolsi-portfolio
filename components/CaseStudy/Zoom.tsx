"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";

interface Shot {
  src: string;
  alt: string;
  width: number;
  height: number;
}

/** Shows a screenshot of the case study over the page, as large as the window allows and never larger than its file. Without scripts its link opens the file. */
export function Zoom() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [shot, setShot] = useState<Shot | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    dialog.current?.closest("article")?.addEventListener(
      "click",
      (event) => {
        if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        const link = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>("a[data-zoom]") : null;
        const image = link?.querySelector("img");
        if (!link || !image) return;
        event.preventDefault();
        // The attributes hold the size of the file, also while it is still loading.
        const [width, height] = ["width", "height"].map((name) => Number(image.getAttribute(name)));
        setShot({ src: link.href, alt: image.alt, width, height });
        dialog.current?.showModal();
      },
      { signal: controller.signal },
    );
    return () => controller.abort();
  }, []);

  return (
    // A click beside the picture closes it, like the Escape key.
    <dialog ref={dialog} className="case-zoom" aria-label="Screenshot" onClick={({ target }) => target === dialog.current && dialog.current.close()}>
      <form method="dialog">
        <button type="submit" className="button">
          Close
        </button>
      </form>
      <div tabIndex={0} role="group" aria-label="The picture, which can be larger than the window">
        {shot && (
          // eslint-disable-next-line @next/next/no-img-element -- the file the page has already loaded
          <img {...shot} alt={shot.alt} style={{ "--file": `${shot.width}px` } as CSSProperties} />
        )}
      </div>
    </dialog>
  );
}
