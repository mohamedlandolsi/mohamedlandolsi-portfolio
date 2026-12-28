import { fillClaims } from "@/lib/content";

/** A paragraph with the numbers of claims in it: "{C2.right} of {C1} came true". */
export function Paragraph({ text }: { text: string }) {
  return <p>{fillClaims(text)}</p>;
}
