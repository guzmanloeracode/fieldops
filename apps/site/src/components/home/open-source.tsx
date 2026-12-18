import { ArrowRight, Bot, Braces, Container as ContainerIcon, Scale, Webhook } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Section, SectionHeading } from "@/components/ui/layout";
import type { Locale } from "@/i18n/locales";
import { API_DOCS_URL, GITHUB_URL, RELAY_GITHUB_URL } from "@/lib/site";
import { GitHubIcon } from "./icons";

const ITEMS = [
  { key: "mit", icon: Scale },
  { key: "compose", icon: ContainerIcon },
  { key: "api", icon: Braces },
  { key: "webhooks", icon: Webhook },
  { key: "mcp", icon: Bot },
] as const;

export async function OpenSource({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale, namespace: "home.openSource" });
  // The production setup from infra/ (the live demo runs on it); the runbook covers TLS, backups and updates.
  const lines: { text: string; kind?: "comment" | "more" }[] = [
    { text: t("comment"), kind: "comment" },
    { text: `git clone ${GITHUB_URL}` },
    { text: "cd fieldops" },
    { text: "docker build -t fieldops-web \\" },
    { text: "  -f infra/docker/web.Dockerfile .", kind: "more" },
    { text: "docker build -t fieldops-worker \\" },
    { text: "  -f infra/docker/worker.Dockerfile .", kind: "more" },
    { text: t("envComment"), kind: "comment" },
    { text: "docker compose --env-file /etc/fieldops/fieldops.env \\" },
    { text: "  -f infra/compose/compose.yml up -d web worker", kind: "more" },
  ];
  const link = "text-primary inline-flex items-center gap-1.5 font-medium hover:underline";
  return (
    <Section id="open-source" labelledBy="open-source-title">
      <div className="grid gap-12 lg:grid-cols-2 lg:items-center">
        <div>
          <SectionHeading id="open-source-title" eyebrow={t("eyebrow")} title={t("title")} lead={t("lead")} />
          <ul className="mt-10 space-y-5">
            {ITEMS.map(({ key, icon: Icon }) => (
              <li key={key} className="flex gap-4">
                <span className="bg-primary/10 text-primary flex size-10 shrink-0 items-center justify-center rounded-lg">
                  <Icon className="size-5" aria-hidden />
                </span>
                <div>
                  <h3 className="font-semibold">{t(`items.${key}.title`)}</h3>
                  <p className="text-muted-foreground mt-0.5 text-pretty">{t(`items.${key}.body`)}</p>
                </div>
              </li>
            ))}
          </ul>
          <div className="mt-8 flex flex-wrap gap-x-6 gap-y-3 text-sm">
            <a href={GITHUB_URL} className={link}>
              <GitHubIcon /> {t("code")}
            </a>
            <a href={API_DOCS_URL} className={link}>
              {t("api")} <ArrowRight className="size-4" aria-hidden />
            </a>
            <a href={RELAY_GITHUB_URL} className={link}>
              {t("relay")} <ArrowRight className="size-4" aria-hidden />
            </a>
          </div>
        </div>
        <div className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-950 text-slate-100 shadow-2xl">
          <div className="flex items-center gap-1.5 border-b border-white/10 px-4 py-3" aria-hidden>
            <span className="size-2.5 rounded-full bg-rose-400/80" />
            <span className="size-2.5 rounded-full bg-amber-400/80" />
            <span className="size-2.5 rounded-full bg-emerald-400/80" />
            <span className="ml-3 font-mono text-xs text-slate-400">~/fieldops</span>
          </div>
          <pre
            tabIndex={0}
            aria-label={t("codeLabel")}
            className="overflow-x-auto p-5 font-mono text-[12.5px] leading-relaxed focus-visible:outline-offset-[-4px]"
          >
            <code>
              {lines.map((l, i) => (
                <span key={i} className={l.kind === "comment" ? "block text-slate-400" : "block"}>
                  {l.kind ? null : <span className="text-sky-300 select-none">$ </span>}
                  {l.kind === "more" ? <span className="select-none">{"  "}</span> : null}
                  {l.text}
                </span>
              ))}
            </code>
          </pre>
          <div className="border-t border-white/10 px-5 py-3 text-sm">
            <a
              href={`${GITHUB_URL}/blob/main/docs/RUNBOOK.md`}
              className="inline-flex items-center gap-1.5 text-sky-300 hover:underline"
            >
              {t("runbook")} <ArrowRight className="size-4" aria-hidden />
            </a>
          </div>
        </div>
      </div>
    </Section>
  );
}
