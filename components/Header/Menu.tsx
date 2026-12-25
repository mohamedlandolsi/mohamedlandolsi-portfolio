"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef, type FocusEvent } from "react";
import { ThemeToggle } from "@/components/ThemeToggle/ThemeToggle";
import { SITE_LINKS } from "./links";

const ID = "site-menu";

/**
 * The four links on a phone: a button and a menu over the whole screen. The browser opens it, closes it with
 * Escape and tells screen readers about both, so it also works before the scripts have arrived.
 */
export function Menu({ name }: { name: string }) {
  const menu = useRef<HTMLElement>(null);
  const pathname = usePathname();
  const close = () => menu.current?.hidePopover();

  /** Nothing behind the menu can be seen, so it closes when the keyboard leaves it. */
  function leave({ relatedTarget, currentTarget }: FocusEvent<HTMLElement>) {
    if (relatedTarget && !currentTarget.contains(relatedTarget)) close();
  }

  return (
    <>
      <button type="button" className="menu-button" popoverTarget={ID}>
        Menu
      </button>
      <nav ref={menu} id={ID} popover="auto" className="menu" aria-label="Menu" onBlur={leave}>
        <div className="menu-top">
          <span>{name}</span>
          <ThemeToggle />
          <button type="button" className="menu-button" popoverTarget={ID} popoverTargetAction="hide">
            Close
          </button>
        </div>
        <ul>
          {SITE_LINKS.map(({ href, label }) => (
            <li key={href}>
              <Link href={href} aria-current={href === pathname ? "page" : undefined} onClick={close}>
                {label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </>
  );
}
