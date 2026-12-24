import { InlineScript } from "@/components/InlineScript/InlineScript";

// While it waits, a part near the screen is laid out as usual. Of the others the browser only reserves a height.
const WAIT = "{content-visibility:auto;contain-intrinsic-block-size:auto 1200px}";

const script = (parts: string[]) => `(function(parts){try{
var visit=performance.getEntriesByType("navigation")[0],style=document.createElement("style"),started;
if(location.hash||!visit||visit.type!=="navigate")return;
style.textContent=parts.map(function(part){return part+"${WAIT}"}).join("");
document.head.append(style);
function afterFrame(then){requestAnimationFrame(function(){setTimeout(then)})}
function next(){if(!style.sheet)return;if(style.sheet.cssRules.length>1){style.sheet.deleteRule(0);afterFrame(next)}else style.remove()}
function start(){if(!started){started=true;next()}}
afterFrame(function(){document.fonts.ready.then(start);setTimeout(start,3000)});
addEventListener("click",function(){style.remove()},{capture:true,once:true})
}catch(e){}})(${JSON.stringify(parts)})`;

/**
 * Stands right after the first screen of a page, so that the first screen is painted before the browser works on the rest (ADR P-19):
 *
 * 1. A script waits for the stylesheets, and the browser does not read on until it has run. The first paint then holds only what
 *    stands above this component.
 * 2. On a fresh visit the script lets the `parts` below (CSS selectors, in order) wait until the fonts are there. Then they are laid
 *    out one per frame, once and in the right font, and nothing of this is left on the page.
 *
 * They do not wait on a reload, on going back or with a hash in the address: there the browser needs every height to find its place.
 * A click ends the waiting for the same reason. After a client-side navigation the script does not run at all.
 */
export function Opening({ parts }: { parts: string[] }) {
  return <InlineScript html={script(parts)} />;
}
