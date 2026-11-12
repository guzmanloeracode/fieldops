import { LinkButton } from "@/components/ui/button";
import type { Locale } from "@/i18n/locales";
import { href } from "@/lib/routes";
import { appUrl } from "@/lib/site";

/** The band at the end of an article: the live demo and Book a demo. */
export function BlogCta({
  locale,
  labels,
}: {
  locale: Locale;
  labels: { title: string; lead: string; demo: string; book: string };
}) {
  return (
    <section
      aria-labelledby="blog-cta"
      className="border-border bg-accent/40 mt-16 rounded-2xl border px-6 py-10 text-center sm:px-10"
    >
      <h2 id="blog-cta" className="text-display-3 font-semibold tracking-tight">
        {labels.title}
      </h2>
      <p className="text-muted-foreground mx-auto mt-3 max-w-xl text-pretty">{labels.lead}</p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <LinkButton href={appUrl("/")}>{labels.demo}</LinkButton>
        <LinkButton href={href(locale, "demo")} variant="outline">
          {labels.book}
        </LinkButton>
      </div>
    </section>
  );
}
