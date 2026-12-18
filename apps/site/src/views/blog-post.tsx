import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { articles } from "@/components/blog/articles";
import { BlogCta } from "@/components/blog/cta";
import { PostMeta } from "@/components/blog/post-meta";
import { mdxComponents } from "@/components/mdx";
import { JsonLd } from "@/components/seo/json-ld";
import { Breadcrumbs } from "@/components/shell/breadcrumbs";
import { Eyebrow } from "@/components/ui/layout";
import { localePath, type Locale } from "@/i18n/locales";
import { BLOG_AUTHOR, neighbors, postBySlug, posts } from "@/lib/blog";
import { absoluteUrl, ogImagePath, pageMetadata } from "@/lib/seo";

// One blog article (SITE-01): header, the MDX body, previous/next links and the demo call to action, with
// BlogPosting structured data and language alternates (SITE-04).

export function postParams() {
  return posts.map((p) => ({ slug: p.slug }));
}

export function postMetadata(locale: Locale, slug: string): Metadata {
  const post = postBySlug(slug);
  if (!post) return {};
  return {
    ...pageMetadata({
      locale,
      path: `/blog/${slug}`,
      title: post.title[locale],
      description: post.description[locale],
      image: ogImagePath(locale, `post-${slug}`),
      type: "article",
      publishedTime: post.date,
    }),
    authors: [{ name: BLOG_AUTHOR }],
  };
}

export default async function BlogPostView({ locale, slug }: { locale: Locale; slug: string }) {
  setRequestLocale(locale);
  const post = postBySlug(slug);
  const Body = articles[slug]?.[locale];
  if (!post || !Body) notFound();
  const t = await getTranslations({ locale, namespace: "blog" });
  const path = localePath(locale, `/blog/${slug}`);
  const url = absoluteUrl(path);
  const { newer, older } = neighbors(slug);
  return (
    <article>
      <link
        rel="alternate"
        type="application/rss+xml"
        title={t("rss.title")}
        href={localePath(locale, "/blog/rss.xml")}
      />
      <header className="border-border/60 from-accent/40 border-b bg-gradient-to-b to-transparent">
        <div className="mx-auto w-full max-w-3xl space-y-6 px-4 pt-10 pb-12 sm:px-6 sm:pt-14 sm:pb-16">
          <Breadcrumbs locale={locale} page="blog" current={{ label: post.title[locale], path }} />
          <div className="space-y-5">
            <Eyebrow>{t("index.eyebrow")}</Eyebrow>
            <h1 className="text-display-2 font-semibold tracking-tight text-balance">{post.title[locale]}</h1>
            <p className="text-muted-foreground text-lg text-pretty sm:text-xl">{post.description[locale]}</p>
            <PostMeta
              post={post}
              locale={locale}
              byline={t("post.byline", { author: BLOG_AUTHOR })}
              readingTime={t("post.readingTime", { minutes: post.readingMinutes[locale] })}
            />
          </div>
        </div>
      </header>
      <div className="mx-auto w-full max-w-3xl px-4 pt-6 pb-16 sm:px-6 sm:pb-24">
        <div className="text-[1.0625rem]">
          <Body components={mdxComponents} />
        </div>
        {newer || older ? (
          <nav
            aria-label={t("post.navLabel")}
            className="border-border mt-16 grid gap-4 border-t pt-8 sm:grid-cols-2"
          >
            {older ? (
              <Link
                href={localePath(locale, `/blog/${older.slug}`)}
                className="border-border hover:border-primary/50 rounded-xl border p-4"
              >
                <span className="text-muted-foreground block text-sm">{t("post.older")}</span>
                <span className="mt-1 block font-medium">{older.title[locale]}</span>
              </Link>
            ) : (
              <span aria-hidden />
            )}
            {newer ? (
              <Link
                href={localePath(locale, `/blog/${newer.slug}`)}
                className="border-border hover:border-primary/50 rounded-xl border p-4 sm:text-right"
              >
                <span className="text-muted-foreground block text-sm">{t("post.newer")}</span>
                <span className="mt-1 block font-medium">{newer.title[locale]}</span>
              </Link>
            ) : null}
          </nav>
        ) : null}
        <p className="mt-8 text-sm">
          <Link
            href={localePath(locale, "/blog")}
            className="text-primary font-medium underline underline-offset-4"
          >
            {t("post.allArticles")}
          </Link>
        </p>
        <BlogCta
          locale={locale}
          labels={{
            title: t("post.cta.title"),
            lead: t("post.cta.lead"),
            demo: t("post.cta.demo"),
            book: t("post.cta.book"),
          }}
        />
      </div>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BlogPosting",
          headline: post.title[locale],
          description: post.description[locale],
          datePublished: post.date,
          dateModified: post.date,
          author: { "@type": "Person", name: BLOG_AUTHOR },
          publisher: {
            "@type": "Organization",
            name: "FieldOps",
            logo: { "@type": "ImageObject", url: absoluteUrl("/icon.svg") },
          },
          inLanguage: locale === "id" ? "id-ID" : "en-US",
          mainEntityOfPage: { "@type": "WebPage", "@id": url },
          url,
          image: absoluteUrl(ogImagePath(locale, `post-${slug}`)),
        }}
      />
    </article>
  );
}
