import { NavLinks } from "@/components/Header/NavLinks";
import { getProfile, isTodo } from "@/lib/content";

export function Footer() {
  const { name, links } = getProfile();

  return (
    <footer className="shell shell-wide">
      <div className="foot">
        <p>
          {name}, {process.env.BUILD_YEAR}.
          {!isTodo(links.site_repo) && (
            <>
              {" "}
              <a href={links.site_repo}>Source of this site</a>
            </>
          )}
        </p>
        <nav aria-label="Footer">
          <NavLinks />
        </nav>
      </div>
    </footer>
  );
}
