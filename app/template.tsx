"use client";

import { useEffect, useState } from "react";

/** Set once the first page of a visit is on the screen. */
let visiting = false;

/**
 * A template is mounted again on every route change, so each page fades in as it opens. The first page of a visit does not: starting
 * from nothing kept its headline back for up to 0.7 s on a slow phone (ADR P-17). The effect is one CSS animation, off under reduced motion.
 */
export default function Template({ children }: { children: React.ReactNode }) {
  const [fades] = useState(() => visiting);
  useEffect(() => {
    visiting = true;
  }, []);
  return <div className={fades ? "page-enter" : undefined}>{children}</div>;
}
