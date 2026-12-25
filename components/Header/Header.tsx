import Link from "next/link";
import { ThemeToggle } from "@/components/ThemeToggle/ThemeToggle";
import { getProfile } from "@/lib/content";
import { Menu } from "./Menu";
import { NavLinks } from "./NavLinks";

/** The name, the four links and the palette. On phones the links are in a menu, and the palette stays beside it. */
export function Header() {
  const { name } = getProfile();

  return (
    <header className="topnav">
      <div className="shell shell-wide nav-inner">
        <Link href="/" className="nav-mark">
          {name}
        </Link>
        <nav aria-label="Main">
          <NavLinks />
        </nav>
        <ThemeToggle />
        <Menu name={name} />
      </div>
    </header>
  );
}
