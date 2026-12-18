import { evaluate } from "@mdx-js/mdx";
import * as runtime from "react/jsx-runtime";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { mdxComponents } from "@/components/mdx";
import { Breadcrumbs } from "@/components/shell/breadcrumbs";
import { Container, PageHeader, Tag } from "@/components/ui/layout";
import type { Locale } from "@/i18n/locales";
import { formatDate } from "@/lib/blog";
import { releases, type Release } from "@/lib/facts";
import { GITHUB_URL } from "@/lib/site";

// Changelog (SITE-01): every release in the repository's CHANGELOG.md (read at build time by scripts/facts.mjs),
// rendered from its Markdown with the same typography as the blog. No client JavaScript.

export function releaseAnchor(version: string): string {
  return `v${version.replace(/\./g, "-")}`;
}

async function ReleaseNotes({ markdown }: { markdown: string }) {
  // format "md": plain Markdown, no JSX, so text such as "<" or "{" in a note can't break the build.
  const { default: Notes } = await evaluate(markdown, { ...runtime, format: "md" });
  return <Notes components={mdxComponents} />;
}

function heading(r: Release): string {
  return r.title ? `${r.version} — ${r.title}` : r.version;
}

export default async function ChangelogView({ locale }: { locale: Locale }) {
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "changelog" });
  return (
    <>
      <PageHeader
        breadcrumbs={<Breadcrumbs locale={locale} page="changelog" />}
        eyebrow={t("eyebrow")}
        title={t("title")}
        lead={t("lead")}
      >
        {locale === "en" ? null : (
          <p className="text-muted-foreground text-sm" lang={locale}>
            {t("englishOnly")}
          </p>
        )}
      </PageHeader>
      <Container className="grid gap-10 py-14 sm:py-20 lg:grid-cols-[12rem_1fr]">
        <nav aria-label={t("versionsLabel")} className="lg:sticky lg:top-24 lg:self-start">
          <h2 className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
            {t("versionsLabel")}
          </h2>
          <ul className="mt-3 flex flex-wrap gap-2 lg:flex-col lg:gap-1">
            {releases.map((r) => (
              <li key={r.version}>
                <a
                  href={`#${releaseAnchor(r.version)}`}
                  className="text-muted-foreground hover:text-foreground hover:bg-accent block rounded-md px-2 py-1 font-mono text-sm"
                >
                  {r.version}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <ol id="releases" className="space-y-16">
          {releases.map((r, i) => (
            <li key={r.version} id={releaseAnchor(r.version)} className="scroll-mt-24">
              <section aria-labelledby={`${releaseAnchor(r.version)}-title`} lang="en">
                <div className="border-border flex flex-wrap items-center gap-x-3 gap-y-2 border-b pb-4">
                  <h2
                    id={`${releaseAnchor(r.version)}-title`}
                    className="text-display-3 font-semibold tracking-tight"
                  >
                    {heading(r)}
                  </h2>
                  {i === 0 ? <Tag tone="primary">{t("latest")}</Tag> : null}
                  <p className="text-muted-foreground w-full text-sm" lang={locale}>
                    <time dateTime={r.date}>{t("released", { date: formatDate(r.date, locale) })}</time>
                    <span aria-hidden> · </span>
                    <a
                      href={`${GITHUB_URL}/releases/tag/v${r.version}`}
                      className="text-primary font-medium underline underline-offset-4"
                    >
                      {t("githubRelease", { version: r.version })}
                    </a>
                  </p>
                </div>
                <div className="max-w-3xl [&>ul]:mt-4">
                  <ReleaseNotes markdown={r.markdown} />
                </div>
              </section>
            </li>
          ))}
        </ol>
      </Container>
    </>
  );
}
