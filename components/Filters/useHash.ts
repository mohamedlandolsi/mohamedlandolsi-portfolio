import { useSyncExternalStore } from "react";

function subscribeToHash(notify: () => void) {
  window.addEventListener("hashchange", notify);
  return () => window.removeEventListener("hashchange", notify);
}
function readHash() {
  try {
    return decodeURIComponent(window.location.hash.slice(1));
  } catch {
    return "";
  }
}
const noHash = () => "";

/** The URL hash without its sign. It names the row a link points at. */
export const useHash = () => useSyncExternalStore(subscribeToHash, readHash, noHash);
