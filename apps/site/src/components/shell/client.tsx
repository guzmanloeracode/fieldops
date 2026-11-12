"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useState, type ReactNode } from "react";
import { localePath, stripLocale, type Locale } from "@/i18n/locales";
import { cn } from "@/lib/cn";

// The header's only client components. They receive their labels as props, so no message bundle ships to the
// browser (SITE-08 keeps Home under 170 KB of JavaScript).

/** A navigation link that marks the current section with aria-current. */
export function NavLink({
  href,
  children,
  className,
}: {
  href: string;
  children: ReactNode;
  className?: string;
}) {
  const pathname = usePathname() || "/";
  const home = href === "/" || href === "/id";
  const current = home ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);
  return (
    <Link
      href={href}
      aria-current={current ? "page" : undefined}
      className={cn(
        "text-muted-foreground hover:text-foreground aria-[current=page]:text-foreground rounded-md px-3 py-2 text-sm font-medium transition-colors",
        className,
      )}
    >
      {children}
    </Link>
  );
}

/** Links to the same page in the other language. */
export function LanguageSwitch({ labels }: { labels: { label: string; en: string; id: string } }) {
  const pathname = usePathname() || "/";
  const { locale, path } = stripLocale(pathname);
  const other: Locale = locale === "en" ? "id" : "en";
  return (
    <a
      href={localePath(other, path)}
      hrefLang={other}
      lang={other}
      aria-label={`${labels.label}: ${other === "en" ? labels.en : labels.id}`}
      className="text-muted-foreground hover:text-foreground hover:bg-accent inline-flex h-9 items-center rounded-md px-2.5 text-sm font-semibold uppercase"
    >
      {other}
    </a>
  );
}

/** Light and dark themes (SITE-03). The choice is kept in localStorage; until then the system setting wins. */
export function ThemeToggle({ labels }: { labels: { toDark: string; toLight: string } }) {
  const [dark, setDark] = useState<boolean | null>(null);
  useEffect(() => setDark(document.documentElement.classList.contains("dark")), []);
  const toggle = () => {
    const next = !document.documentElement.classList.contains("dark");
    document.documentElement.classList.toggle("dark", next);
    document.documentElement.style.colorScheme = next ? "dark" : "light";
    try {
      localStorage.setItem("theme", next ? "dark" : "light");
    } catch {
      // Private windows can refuse storage; the theme still changes for this page.
    }
    setDark(next);
  };
  const label = dark ? labels.toLight : labels.toDark;
  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={label}
      title={label}
      className="text-muted-foreground hover:text-foreground hover:bg-accent inline-flex size-9 items-center justify-center rounded-md"
    >
      <svg
        viewBox="0 0 24 24"
        className="size-4.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        aria-hidden
      >
        <path className="dark:hidden" d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
        <g className="hidden dark:block">
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
        </g>
      </svg>
    </button>
  );
}

/** The small-screen menu: a disclosure button and a panel with the same links as the desktop navigation. */
export function MobileNav({
  labels,
  links,
  actions,
}: {
  labels: { open: string; close: string; menu: string };
  links: { href: string; label: string }[];
  actions: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const id = useId();
  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);
  return (
    <div className="lg:hidden">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        aria-label={open ? labels.close : labels.open}
        onClick={() => setOpen((v) => !v)}
        className="hover:bg-accent inline-flex size-10 items-center justify-center rounded-md"
      >
        <svg
          viewBox="0 0 24 24"
          className="size-5"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          aria-hidden
        >
          {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
        </svg>
      </button>
      <nav
        id={id}
        aria-label={labels.menu}
        hidden={!open}
        className="border-border bg-background absolute inset-x-0 top-full border-b shadow-lg"
      >
        <ul className="mx-auto max-w-6xl space-y-1 px-4 py-4 sm:px-6">
          {links.map((l) => (
            <li key={l.href}>
              <NavLink href={l.href} className="block px-2 py-3 text-base">
                {l.label}
              </NavLink>
            </li>
          ))}
        </ul>
        <div className="mx-auto flex max-w-6xl flex-wrap gap-3 px-4 pb-5 sm:px-6">{actions}</div>
      </nav>
    </div>
  );
}
