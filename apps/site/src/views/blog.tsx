import Link from "next/link";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { PostMeta } from "@/components/blog/post-meta";
import { JsonLd } from "@/components/seo/json-ld";
import { Breadcrumbs } from "@/components/shell/breadcrumbs";
import { Container, PageHeader } from "@/components/ui/layout";
import { localePath, type Locale } from "@/i18n/locales";
import { BLOG_AUTHOR, posts } from "@/lib/blog";
import { absoluteUrl } from "@/lib/seo";

// Blog index (SITE-01): every article, newest first, with its date and reading time, and the RSS feed.
export default async function BlogIndexView({ locale }: { locale: Locale }) {
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "blog" });
  const feed = localePath(locale, "/blog/rss.xml");
  return (
    <>
      <link rel="alternate" type="application/rss+xml" title={t("rss.title")} href={feed} />
      <PageHeader
        breadcrumbs={<Breadcrumbs locale={locale} page="blog" />}
        eyebrow={t("index.eyebrow")}
        title={t("index.title")}
        lead={t("index.lead")}
      />
      <Container className="py-14 sm:py-20">
        <h2 className="sr-only">{t("index.listLabel")}</h2>
        <ul className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {posts.map((post) => (
            <li key={post.slug}>
              <article className="group border-border bg-card hover:border-primary/50 relative flex h-full flex-col rounded-2xl border p-6 shadow-sm transition-colors">
                <PostMeta
                  post={post}
                  locale={locale}
                  readingTime={t("index.readingTime", { minutes: post.readingMinutes[locale] })}
                />
                <h3 className="text-display-3 mt-4 font-semibold tracking-tight text-balance">
                  <Link
                    href={localePath(locale, `/blog/${post.slug}`)}
                    className="after:absolute after:inset-0 after:rounded-2xl focus-visible:outline-none group-focus-within:underline"
                  >
                    {post.title[locale]}
                  </Link>
                </h3>
                <p className="text-muted-foreground mt-3 text-pretty">{post.description[locale]}</p>
                <span aria-hidden className="text-primary mt-auto pt-6 text-sm font-medium">
                  →
                </span>
              </article>
            </li>
          ))}
        </ul>
        <p className="mt-10 text-sm">
          <a href={feed} className="text-primary font-medium underline underline-offset-4">
            {t("index.rss")}
          </a>
        </p>
      </Container>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Blog",
          name: t("rss.title"),
          url: absoluteUrl(localePath(locale, "/blog")),
          inLanguage: locale === "id" ? "id-ID" : "en-US",
          blogPost: posts.map((p) => ({
            "@type": "BlogPosting",
            headline: p.title[locale],
            datePublished: p.date,
            author: { "@type": "Person", name: BLOG_AUTHOR },
            url: absoluteUrl(localePath(locale, `/blog/${p.slug}`)),
          })),
        }}
      />
    </>
  );
}
