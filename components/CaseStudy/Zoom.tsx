"use client";

import { useEffect, useRef, useState } from "react";

interface Shot {
  src: string;
  alt: string;
  width: number;
  height: number;
}

/** Shows a screenshot of the case study at its full size, over the page. Without scripts its link opens the file. */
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
        setShot({ src: link.href, alt: image.alt, width: image.width, height: image.height });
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
          <img {...shot} alt={shot.alt} />
        )}
      </div>
    </dialog>
  );
}
