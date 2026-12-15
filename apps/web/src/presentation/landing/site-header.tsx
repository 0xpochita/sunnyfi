import { ButtonLink } from "../ui/button-link";
import { Logo } from "../ui/logo";
import { NAV_LINKS } from "./content";

export function SiteHeader() {
  return (
    <header className="fixed inset-x-0 top-3 z-50 flex justify-center px-4">
      <nav
        aria-label="Main"
        className="flex items-center gap-1 rounded-full bg-white/85 p-1.5 pl-3 shadow-[0_8px_30px_-12px_rgb(90_40_10/0.35)] ring-1 ring-ink/5 backdrop-blur-xl"
      >
        <Logo />
        <ul className="mx-3 hidden items-center gap-1 md:flex">
          {NAV_LINKS.map((link) => (
            <li key={link.href}>
              <a
                href={link.href}
                className="rounded-full px-3 py-1.5 text-sm text-ink/80 transition-colors hover:bg-ink/5 hover:text-ink"
              >
                {link.label}
              </a>
            </li>
          ))}
        </ul>
        <ButtonLink href="#cta" size="sm">
          Launch app
        </ButtonLink>
      </nav>
    </header>
  );
}
