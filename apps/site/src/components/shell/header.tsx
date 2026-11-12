import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { localePath, type Locale } from "@/i18n/locales";
import { href, type RouteKey } from "@/lib/routes";
import { appUrl } from "@/lib/site";
import { LinkButton } from "@/components/ui/button";
import { LanguageSwitch, MobileNav, NavLink, ThemeToggle } from "./client";
import { Logo } from "./logo";

const NAV: RouteKey[] = ["features", "useCases", "pricing", "changelog", "blog"];

export async function Header({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale, namespace: "common" });
  const links = NAV.map((key) => ({ href: href(locale, key), label: t(`routes.${key}`) }));
  const actions = (
    <>
      <LinkButton href={appUrl("/sign-in")} variant="ghost" size="sm">
        {t("cta.signIn")}
      </LinkButton>
      <LinkButton href={appUrl("/")} size="sm">
        {t("cta.liveDemo")}
      </LinkButton>
    </>
  );
  return (
    <header className="border-border/60 bg-background/85 supports-[backdrop-filter]:bg-background/70 sticky top-0 z-40 border-b backdrop-blur">
      <div className="relative mx-auto flex h-16 max-w-6xl items-center gap-4 px-4 sm:px-6">
        <Link href={localePath(locale, "/")} className="flex items-center gap-2 text-base font-semibold">
          <Logo /> <span>FieldOps</span>
        </Link>
        <nav aria-label={t("nav.label")} className="ml-4 hidden lg:block">
          <ul className="flex items-center gap-1">
            {links.map((l) => (
              <li key={l.href}>
                <NavLink href={l.href}>{l.label}</NavLink>
              </li>
            ))}
          </ul>
        </nav>
        <div className="ml-auto flex items-center gap-1">
          <LanguageSwitch
            labels={{ label: t("language.label"), en: t("language.en"), id: t("language.id") }}
          />
          <ThemeToggle labels={{ toDark: t("theme.toDark"), toLight: t("theme.toLight") }} />
          <div className="hidden items-center gap-2 pl-2 lg:flex">{actions}</div>
          <MobileNav
            labels={{ open: t("nav.open"), close: t("nav.close"), menu: t("nav.menu") }}
            links={links}
            actions={actions}
          />
        </div>
      </div>
    </header>
  );
}
