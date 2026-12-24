"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { tieParts } from "@/components/Model/loader";

/** Ties the list of stages to the model beside it: the open stage stands forward there. The list is plain HTML and works on its own. */
export function StageLink({ children }: { children: ReactNode }) {
  const map = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const box = map.current?.querySelector(".model");
    const stages = [...(map.current?.querySelectorAll<HTMLDetailsElement>("details[data-part]") ?? [])];
    if (!box || stages.length === 0) return;
    const partOf = (stage: HTMLDetailsElement | undefined) => stage?.dataset.part ?? null;
    const getOpen = () => partOf(stages.find(({ open }) => open));
    let chosen = getOpen();

    const bring = tieParts(box, chosen, (part) => {
      const stage = stages.find((candidate) => partOf(candidate) === part);
      if (!stage) return;
      stage.open = true;
      choose(part);
      stage.scrollIntoView({ block: "nearest" });
    });
    function choose(part: string | null) {
      chosen = part;
      bring(part);
    }

    const controller = new AbortController();
    const { signal } = controller;
    for (const stage of stages) {
      stage.addEventListener(
        "toggle",
        () => {
          const open = getOpen();
          if (open !== chosen) choose(open);
        },
        { signal },
      );
      const summary = stage.querySelector("summary");
      summary?.addEventListener("pointerenter", ({ pointerType }) => pointerType === "mouse" && bring(partOf(stage)), { signal });
      summary?.addEventListener("pointerleave", ({ pointerType }) => pointerType === "mouse" && bring(chosen), { signal });
    }
    return () => controller.abort();
  }, []);

  return (
    <div ref={map} className="case-map">
      {children}
    </div>
  );
}
