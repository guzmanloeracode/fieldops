import Link from "next/link";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { ContactForm, type ContactFormLabels } from "@/components/contact/contact-form";
import { Breadcrumbs } from "@/components/shell/breadcrumbs";
import { LinkButton } from "@/components/ui/button";
import { Container, PageHeader } from "@/components/ui/layout";
import type { Locale } from "@/i18n/locales";
import { href } from "@/lib/routes";
import { API_DOCS_URL, appUrl, GITHUB_URL } from "@/lib/site";

// Contact and Book a demo (SITE-01, SITE-06). The form posts to /api/contact, which the site's nginx forwards to
// FieldOps Web; replies go out by email from a person.
export type ContactKind = "contact" | "demo";

export default async function ContactView({ locale, kind }: { locale: Locale; kind: ContactKind }) {
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: `contact.${kind}` });
  const f = await getTranslations({ locale, namespace: "contact.form" });
  const common = await getTranslations({ locale, namespace: "common" });

  const errorKeys = {
    name: ["required", "too_long"],
    email: ["required", "invalid", "too_long"],
    company: ["too_long"],
    team_size: ["invalid"],
    topic: ["invalid"],
    message: ["required", "too_short", "too_long"],
  } as const;
  const labels: ContactFormLabels = {
    formTitle: t("formTitle"),
    submit: t("submit"),
    sending: f("sending"),
    required: f("required"),
    optional: f("optional"),
    name: f("name"),
    email: f("email"),
    emailHint: f("emailHint"),
    company: f("company"),
    teamSize: f("teamSize"),
    teamSizeNone: f("teamSizeNone"),
    teamSizes: f.raw("teamSizes") as Record<string, string>,
    topic: kind === "demo" ? f("focus") : f("topic"),
    topics: (kind === "demo" ? f.raw("focuses") : f.raw("topics")) as Record<string, string>,
    message: f("message"),
    messageHint: f("messageHint"),
    demoMessage: f("demoMessage"),
    demoMessageHint: f("demoMessageHint"),
    waitlistMessageHint: f("waitlistMessageHint"),
    honeypot: f("honeypot"),
    summaryTitle: f("summaryTitle"),
    // {name} and {email} are filled in by the form once it knows them.
    sentTitle: t.raw("sentTitle") as string,
    sentBody: t.raw("sentBody") as string,
    another: f("another"),
    errors: {
      ...(Object.fromEntries(
        Object.entries(errorKeys).map(([field, codes]) => [
          field,
          Object.fromEntries(codes.map((c) => [c, f(`errors.${field}.${c}`)])),
        ]),
      ) as ContactFormLabels["errors"]),
      form: {
        too_fast: f("errors.form.too_fast"),
        rate_limited: f("errors.form.rate_limited"),
        network: f("errors.form.network"),
        invalid: f("errors.form.invalid"),
      },
    },
  };
  const privacy = f.rich("privacy", {
    link: (chunks) => (
      <Link href={href(locale, "privacy")} className="text-primary font-medium underline underline-offset-2">
        {chunks}
      </Link>
    ),
  });

  return (
    <>
      <PageHeader
        breadcrumbs={<Breadcrumbs locale={locale} page={kind} />}
        eyebrow={t("hero.eyebrow")}
        title={t("hero.title")}
        lead={t("hero.lead")}
      />
      <Container className="grid gap-10 py-12 sm:py-16 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] lg:gap-14">
        <div className="border-border bg-card relative rounded-2xl border p-5 shadow-sm sm:p-8">
          <ContactForm kind={kind} locale={locale} labels={labels} privacy={privacy} />
        </div>
        <aside aria-labelledby="contact-aside" className="space-y-6">
          <h2 id="contact-aside" className="text-lg font-semibold">
            {t("asideTitle")}
          </h2>
          {kind === "demo" ? (
            <>
              <ul className="space-y-3">
                {(["board", "technician", "money", "you"] as const).map((k) => (
                  <li key={k} className="flex gap-3">
                    <span className="bg-primary mt-2 size-1.5 shrink-0 rounded-full" aria-hidden />
                    <span className="text-muted-foreground">{t(`covers.${k}`)}</span>
                  </li>
                ))}
              </ul>
              <div className="border-border space-y-3 rounded-xl border p-5">
                <p className="text-muted-foreground text-sm">{t("selfServe")}</p>
                <LinkButton href={appUrl("/")} variant="outline" size="sm">
                  {common("cta.liveDemo")}
                </LinkButton>
              </div>
            </>
          ) : (
            <ul className="space-y-4">
              {(
                [
                  ["demo", appUrl("/"), common("cta.liveDemo")],
                  ["github", GITHUB_URL, common("cta.github")],
                  ["api", API_DOCS_URL, common("cta.apiDocs")],
                ] as const
              ).map(([k, url, cta]) => (
                <li key={k} className="border-border space-y-2 rounded-xl border p-5">
                  <h3 className="font-semibold">{t(`aside.${k}.title`)}</h3>
                  <p className="text-muted-foreground text-sm">{t(`aside.${k}.body`)}</p>
                  <a
                    href={url}
                    className="text-primary text-sm font-medium underline-offset-2 hover:underline"
                  >
                    {cta} <span aria-hidden>→</span>
                  </a>
                </li>
              ))}
            </ul>
          )}
        </aside>
      </Container>
    </>
  );
}
