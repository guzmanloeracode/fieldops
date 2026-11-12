import {
  countSiteInquiries,
  listSiteInquiries,
  sitePageviewStats,
  type SiteInquiryRow,
  type SitePageviewStats,
} from "@fieldops/db";
import {
  SITE_INQUIRY_KINDS,
  SITE_INQUIRY_STATUSES,
  type SiteInquiryKind,
  type SiteInquiryStatus,
} from "@fieldops/shared";
import { ExternalLink, Inbox, Mail } from "lucide-react";
import Link from "next/link";
import { getFormatter, getTranslations } from "next-intl/server";
import { EmptyState, PageHeader } from "@/components/app/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { cn } from "@/lib/utils";
import { db } from "@/server/db";
import { deleteInquiryAction, setInquiryStatusAction } from "./actions";
import { requireOperator } from "./guard";

// The operator page (ADR 025): messages from the FieldOps Site's contact and Book a demo forms, and the site's page
// views. Behind HTTP Basic auth with OPERATOR_PASSWORD, outside any organization; the demo reset doesn't touch it.
export const dynamic = "force-dynamic";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://getfieldops.tinggalpake.com";

type Search = { status?: string; kind?: string };

function pick<T extends string>(values: readonly T[], v: string | undefined): T | null {
  return v && (values as readonly string[]).includes(v) ? (v as T) : null;
}

export default async function OperatorPage({ searchParams }: { searchParams: Promise<Search> }) {
  await requireOperator();
  const sp = await searchParams;
  // New messages first; "all" shows every status.
  const status = sp.status === "all" ? null : (pick(SITE_INQUIRY_STATUSES, sp.status) ?? "new");
  const kind = pick(SITE_INQUIRY_KINDS, sp.kind);
  const [t, format, rows, counts, stats] = await Promise.all([
    getTranslations("site.operator"),
    getFormatter(),
    listSiteInquiries(db, { status, kind }),
    countSiteInquiries(db),
    sitePageviewStats(db, 30),
  ]);
  const href = (next: Search) => {
    const q = new URLSearchParams();
    const s = next.status ?? status ?? "all";
    const k = next.kind ?? kind ?? "";
    if (s !== "new") q.set("status", s);
    if (k && k !== "all") q.set("kind", k);
    const qs = q.toString();
    return qs ? `/operator?${qs}` : "/operator";
  };
  const total = counts.new + counts.handled + counts.spam;

  return (
    <div className="space-y-10">
      <PageHeader
        title={t("title")}
        description={t("description")}
        actions={
          <Button variant="outline" size="sm" asChild>
            <a href={SITE_URL}>
              <ExternalLink /> {t("openSite")}
            </a>
          </Button>
        }
      />

      <section aria-labelledby="inquiries" className="space-y-4">
        <h2 id="inquiries" className="text-lg font-semibold">
          {t("inquiries")}
        </h2>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3 text-sm">
          <FilterGroup
            label={t("status.label")}
            items={[
              ...SITE_INQUIRY_STATUSES.map((s) => ({
                key: s,
                label: `${t(`status.${s}`)} (${counts[s]})`,
                href: href({ status: s }),
                current: status === s,
              })),
              {
                key: "all",
                label: `${t("status.all")} (${total})`,
                href: href({ status: "all" }),
                current: !status,
              },
            ]}
          />
          <FilterGroup
            label={t("kind.label")}
            items={[
              { key: "all", label: t("kind.all"), href: href({ kind: "all" }), current: !kind },
              ...SITE_INQUIRY_KINDS.map((k) => ({
                key: k,
                label: t(`kind.${k}`),
                href: href({ kind: k }),
                current: kind === k,
              })),
            ]}
          />
        </div>
        {rows.length === 0 ? (
          <EmptyState icon={<Inbox />} title={t("empty")} description={t("emptyHint")} />
        ) : (
          <ul className="space-y-3" aria-label={t("inquiries")}>
            {rows.map((row) => (
              <li key={row.id}>
                <InquiryCard
                  row={row}
                  received={format.dateTime(row.createdAt, { dateStyle: "medium", timeStyle: "short" })}
                  t={t}
                />
              </li>
            ))}
          </ul>
        )}
      </section>

      <Views stats={stats} t={t} format={format} />
    </div>
  );
}

function FilterGroup({
  label,
  items,
}: {
  label: string;
  items: { key: string; label: string; href: string; current: boolean }[];
}) {
  return (
    <nav aria-label={label} className="flex flex-wrap items-center gap-1">
      <span className="text-muted-foreground mr-1">{label}:</span>
      {items.map((i) => (
        <Link
          key={i.key}
          href={i.href}
          aria-current={i.current ? "page" : undefined}
          className={cn(
            "rounded-md px-2.5 py-1 font-medium",
            i.current ? "bg-primary text-primary-foreground" : "hover:bg-accent",
          )}
        >
          {i.label}
        </Link>
      ))}
    </nav>
  );
}

type T = Awaited<ReturnType<typeof getTranslations<"site.operator">>>;

const KIND_VARIANT: Record<SiteInquiryKind, "default" | "secondary" | "outline"> = {
  demo: "default",
  waitlist: "secondary",
  contact: "outline",
};

function InquiryCard({ row, received, t }: { row: SiteInquiryRow; received: string; t: T }) {
  const status = row.status as SiteInquiryStatus;
  const kind = row.kind as SiteInquiryKind;
  const details = [
    row.company,
    row.teamSize ? t("teamSize", { size: row.teamSize }) : null,
    row.topic ? t("topic", { topic: row.topic }) : null,
    t(`language.${row.locale === "id" ? "id" : "en"}`),
  ].filter(Boolean);
  const subject = encodeURIComponent(`FieldOps — ${t(`kind.${kind}`)}`);
  return (
    <Card className={cn(status !== "new" && "opacity-80")}>
      <CardHeader className="gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant={KIND_VARIANT[kind]}>{t(`kind.${kind}`)}</Badge>
          {status !== "new" ? <Badge variant="outline">{t(`status.${status}`)}</Badge> : null}
          <CardTitle className="text-base">{row.name}</CardTitle>
          <a href={`mailto:${row.email}?subject=${subject}`} className="text-primary text-sm hover:underline">
            {row.email}
          </a>
        </div>
        <CardDescription>
          {t("received", { date: received })}
          {details.length ? ` · ${details.join(" · ")}` : ""}
          {row.notifiedAt ? ` · ${t("notified")}` : ""}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className={cn("text-sm whitespace-pre-wrap", !row.message && "text-muted-foreground italic")}>
          {row.message || t("noMessage")}
        </p>
        <div className="flex flex-wrap items-center gap-2">
          <Button size="sm" asChild>
            <a href={`mailto:${row.email}?subject=${subject}`}>
              <Mail /> {t("reply")}
            </a>
          </Button>
          <StatusButton id={row.id} status={status === "new" ? "handled" : "new"}>
            {status === "new" ? t("markHandled") : t("markNew")}
          </StatusButton>
          {status !== "spam" ? (
            <StatusButton id={row.id} status="spam">
              {t("markSpam")}
            </StatusButton>
          ) : null}
          <details className="group">
            <summary className="text-muted-foreground hover:text-foreground cursor-pointer rounded-md px-2 py-1 text-sm">
              {t("more")}
            </summary>
            <form action={deleteInquiryAction} className="mt-2 flex items-center gap-3">
              <input type="hidden" name="id" value={row.id} />
              <Button type="submit" size="sm" variant="destructive">
                {t("delete")}
              </Button>
              <span className="text-muted-foreground text-xs">{t("deleteHint")}</span>
            </form>
          </details>
        </div>
      </CardContent>
    </Card>
  );
}

function StatusButton({ id, status, children }: { id: string; status: SiteInquiryStatus; children: string }) {
  return (
    <form action={setInquiryStatusAction}>
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="status" value={status} />
      <Button type="submit" size="sm" variant="outline">
        {children}
      </Button>
    </form>
  );
}

function Views({
  stats,
  t,
  format,
}: {
  stats: SitePageviewStats;
  t: T;
  format: Awaited<ReturnType<typeof getFormatter>>;
}) {
  const max = Math.max(1, ...stats.days.map((d) => d.views));
  const day = (iso: string) =>
    format.dateTime(new Date(`${iso}T00:00:00Z`), { day: "numeric", month: "short", timeZone: "UTC" });
  return (
    <section aria-labelledby="views" className="space-y-4">
      <div className="space-y-1">
        <h2 id="views" className="text-lg font-semibold">
          {t("views")}
        </h2>
        <p className="text-muted-foreground text-sm">{t("viewsPeriod")}</p>
        <p className="text-2xl font-semibold tabular-nums">{t("totalViews", { count: stats.total })}</p>
      </div>
      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle className="text-base">{t("perDay")}</CardTitle>
          </CardHeader>
          <CardContent>
            {/* Bars for the eye; the table under them for screen readers and exact numbers. */}
            <div className="flex h-28 items-end gap-1" aria-hidden>
              {stats.days.map((d) => (
                <div
                  key={d.day}
                  title={`${day(d.day)}: ${d.views}`}
                  className="bg-primary/80 min-h-px flex-1 rounded-t-sm"
                  style={{ height: `${(d.views / max) * 100}%` }}
                />
              ))}
            </div>
            <details className="mt-3">
              <summary className="text-muted-foreground cursor-pointer text-sm">{t("perDay")}</summary>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{t("day")}</TableHead>
                    <TableHead className="text-right">{t("count")}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {[...stats.days].reverse().map((d) => (
                    <TableRow key={d.day}>
                      <TableCell>{day(d.day)}</TableCell>
                      <TableCell className="text-right tabular-nums">{d.views}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </details>
          </CardContent>
        </Card>
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-base">{t("topPages")}</CardTitle>
          </CardHeader>
          <CardContent>
            <Table aria-label={t("topPages")}>
              <TableHeader>
                <TableRow>
                  <TableHead>{t("page")}</TableHead>
                  <TableHead className="text-right">{t("count")}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {stats.pages.map((p) => (
                  <TableRow key={p.path}>
                    <TableCell className="font-mono text-xs">{p.path}</TableCell>
                    <TableCell className="text-right tabular-nums">{p.views}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-base">{t("topReferrers")}</CardTitle>
          </CardHeader>
          <CardContent>
            {stats.referrers.length === 0 ? (
              <p className="text-muted-foreground text-sm">{t("noReferrers")}</p>
            ) : (
              <Table aria-label={t("topReferrers")}>
                <TableHeader>
                  <TableRow>
                    <TableHead>{t("referrer")}</TableHead>
                    <TableHead className="text-right">{t("count")}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {stats.referrers.map((r) => (
                    <TableRow key={r.host}>
                      <TableCell>{r.host}</TableCell>
                      <TableCell className="text-right tabular-nums">{r.views}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </div>
    </section>
  );
}
