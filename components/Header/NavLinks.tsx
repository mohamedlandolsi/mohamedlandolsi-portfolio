"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { SITE_LINKS } from "./links";

/** The four links in a row. The page you are on is underlined. */
export function NavLinks() {
  const pathname = usePathname();
  return (
    <div className="nav-links">
      {SITE_LINKS.map(({ href, label }) => (
        <Link key={href} href={href} aria-current={href === pathname ? "page" : undefined}>
          {label}
        </Link>
      ))}
    </div>
  );
}
