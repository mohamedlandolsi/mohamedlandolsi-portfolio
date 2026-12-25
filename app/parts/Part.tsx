import type { ReactNode } from "react";

export function Chapter({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="chapter">
      <h2 className="type-chapter">{title}</h2>
      {children}
    </section>
  );
}

export function Part({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="mt-16 first-of-type:mt-0">
      <h3 className="type-entry mb-6">{title}</h3>
      {children}
    </div>
  );
}
