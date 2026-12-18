import { getTranslations } from "next-intl/server";
import type { Locale } from "@/i18n/locales";
import { cn } from "@/lib/cn";
import {
  HOUR_LABELS,
  JOBS,
  LANES,
  NOW,
  QUEUE,
  SLA_MINUTES,
  pos,
  type BoardJob,
  type JobState,
  type Tone,
} from "./board-data";

// The hero's dispatch board (SITE-02), drawn in HTML. What the server renders is a complete still frame: the view for
// visitors who prefer reduced motion, for no-JS visitors and before GSAP arrives. src/motion/scenes/dispatch-board.ts
// animates the elements marked with data-scene. Everything scales with the board's width (container query units),
// and the whole board is decoration: aria-hidden, with a text summary next to it.

const TONES: Record<Tone, string> = {
  sky: "border-l-sky-500 bg-sky-500/10 dark:bg-sky-400/15",
  violet: "border-l-violet-500 bg-violet-500/10 dark:bg-violet-400/15",
  amber: "border-l-amber-500 bg-amber-500/12 dark:bg-amber-400/15",
  emerald: "border-l-emerald-500 bg-emerald-500/10 dark:bg-emerald-400/15",
  // Opaque: the incoming job overlaps another one while the conflict shows.
  rose: "border-l-rose-500 bg-rose-50 dark:bg-rose-950",
};

const CHIPS: Record<JobState, string> = {
  scheduled: "bg-sky-100 text-sky-900 dark:bg-sky-900/70 dark:text-sky-100",
  enRoute: "bg-violet-100 text-violet-900 dark:bg-violet-900/70 dark:text-violet-100",
  inProgress: "bg-amber-100 text-amber-950 dark:bg-amber-900/70 dark:text-amber-100",
  completed: "bg-emerald-100 text-emerald-900 dark:bg-emerald-900/70 dark:text-emerald-100",
};

const PRIORITY = {
  urgent: "bg-rose-100 text-rose-900 dark:bg-rose-900/70 dark:text-rose-100",
  high: "bg-amber-100 text-amber-950 dark:bg-amber-900/70 dark:text-amber-100",
  normal: "bg-muted text-foreground",
};

const AVATARS = ["bg-sky-600", "bg-violet-600", "bg-emerald-700", "bg-amber-700"];

function Chip({ className, children, scene }: { className: string; children: string; scene?: string }) {
  return (
    <span
      data-scene={scene}
      className={cn(
        "rounded-full px-[0.55em] py-[0.1em] text-[0.82em] leading-[1.5] font-medium whitespace-nowrap",
        className,
      )}
    >
      {children}
    </span>
  );
}

function Stack({ children, className }: { children: React.ReactNode; className?: string }) {
  return <span className={cn("grid *:[grid-area:1/1]", className)}>{children}</span>;
}

export async function Board({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale, namespace: "home.board" });
  const status = (s: JobState) => t(`status.${s}`);

  const block = (job: BoardJob) => {
    const p = pos(job.start, job.end);
    const active = job.scene === "active";
    const incoming = job.scene === "incoming";
    return (
      <div
        key={job.id}
        data-scene={incoming ? "incoming" : active ? "active-job" : job.scene}
        className={cn(
          "absolute top-[9%] bottom-[9%] overflow-hidden rounded-[0.5em] border-l-[0.25em] px-[0.5em] py-[0.35em]",
          TONES[job.tone],
          incoming && "z-10 opacity-0 shadow-lg",
        )}
        style={{ left: p.left, width: p.width }}
      >
        <div className="hidden items-center justify-between gap-[0.4em] @lg:flex">
          <span className="text-muted-foreground truncate font-mono text-[0.8em]">{job.number}</span>
          {active ? (
            <Stack className="hidden @lg:grid">
              {(["enRoute", "inProgress", "completed"] as const).map((s) => (
                <Chip key={s} scene={`status-${s}`} className={cn(CHIPS[s], s !== "enRoute" && "opacity-0")}>
                  {status(s)}
                </Chip>
              ))}
            </Stack>
          ) : incoming ? (
            <Chip className={cn(PRIORITY.urgent, "hidden @lg:inline")}>{t("priority.urgent")}</Chip>
          ) : (
            <Chip className={cn(CHIPS[job.state], "hidden @2xl:inline")}>{status(job.state)}</Chip>
          )}
        </div>
        <p className="mt-[0.15em] truncate font-semibold">{t(`jobs.${job.id}.title`)}</p>
        <p className="text-muted-foreground hidden truncate text-[0.9em] @xl:block">
          {t(`jobs.${job.id}.customer`)}
        </p>
        {active ? (
          <span className="absolute inset-x-0 bottom-0 h-[0.2em] bg-violet-500/15">
            <span data-scene="progress" className="block h-full w-full origin-left scale-x-0 bg-violet-500" />
          </span>
        ) : null}
        {job.scene === "conflict-partner" || incoming ? (
          <span
            data-scene={incoming ? "incoming-ring" : "conflict-ring"}
            className="pointer-events-none absolute inset-0 rounded-[0.5em] opacity-0 ring-[0.15em] ring-rose-500 ring-inset"
          />
        ) : null}
      </div>
    );
  };

  const now = pos(NOW, NOW).left;
  return (
    <div className="@container">
      <div
        aria-hidden
        data-board
        className="border-border bg-card text-foreground relative flex aspect-[4/3.4] flex-col overflow-hidden rounded-2xl border text-[length:clamp(9px,1.55cqw,13px)] leading-snug shadow-2xl shadow-sky-950/10 select-none sm:aspect-[16/10] lg:aspect-[16/8.4] dark:shadow-black/40"
      >
        {/* Window bar */}
        <div className="border-border bg-muted/50 flex items-center gap-[0.8em] border-b px-[1em] py-[0.6em]">
          <span className="hidden gap-[0.35em] @md:flex">
            <span className="size-[0.7em] rounded-full bg-rose-400/80" />
            <span className="size-[0.7em] rounded-full bg-amber-400/80" />
            <span className="size-[0.7em] rounded-full bg-emerald-400/80" />
          </span>
          <span className="font-semibold">{t("title")}</span>
          <span className="border-border bg-background hidden rounded-[0.45em] border p-[0.15em] @xl:flex">
            {(["day", "week", "map"] as const).map((v) => (
              <span
                key={v}
                className={cn(
                  "rounded-[0.35em] px-[0.6em] py-[0.1em]",
                  v === "day" ? "bg-primary text-primary-foreground" : "text-muted-foreground",
                )}
              >
                {t(`views.${v}`)}
              </span>
            ))}
          </span>
          <span className="text-muted-foreground hidden @sm:inline">{t("today")}</span>
          <span className="ml-auto" />
          <Stack>
            <span
              data-scene="chip-ok"
              className="flex items-center gap-[0.35em] text-emerald-700 dark:text-emerald-300"
            >
              <svg
                viewBox="0 0 16 16"
                className="size-[1em]"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path d="M3.5 8.5l3 3 6-7" />
              </svg>
              {t("noConflicts")}
            </span>
            <span
              data-scene="chip-conflict"
              className="flex items-center gap-[0.35em] text-rose-700 opacity-0 dark:text-rose-300"
            >
              <svg
                viewBox="0 0 16 16"
                className="size-[1em]"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path d="M8 3.5v5M8 11.5v.5" />
                <circle cx="8" cy="8" r="6.5" />
              </svg>
              {t("conflict")}
            </span>
          </Stack>
          <span className="hidden items-center gap-[0.35em] @md:flex">
            <span className="relative flex size-[0.6em]">
              <span className="absolute inset-0 rounded-full bg-emerald-500" />
            </span>
            <span className="text-muted-foreground">{t("live")}</span>
          </span>
        </div>

        <div className="flex min-h-0 flex-1">
          {/* Lanes */}
          <div className="relative flex min-w-0 flex-1 flex-col [--label:2.9em] @2xl:[--label:10em]">
            <div className="border-border text-muted-foreground grid grid-cols-[var(--label)_1fr] border-b">
              <span />
              <div className="relative h-[2em]">
                {HOUR_LABELS.map((h, i) => (
                  <span
                    key={h}
                    className={cn(
                      "absolute top-1/2 -translate-y-1/2 pl-[0.4em] font-mono text-[0.85em]",
                      i % 2 === 1 && "hidden @xl:block",
                    )}
                    style={{ left: pos(h, h).left }}
                  >
                    {String(h).padStart(2, "0")}:00
                  </span>
                ))}
              </div>
            </div>
            <div data-scene="lanes" className="relative grid min-h-0 flex-1 grid-rows-4">
              {LANES.map((lane, i) => (
                <div
                  key={lane}
                  data-scene={`lane-${i}`}
                  className="border-border/70 grid grid-cols-[var(--label)_1fr] border-b last:border-b-0"
                >
                  <div className="border-border/70 flex items-center gap-[0.55em] border-r px-[0.5em]">
                    <span
                      className={cn(
                        "flex size-[1.9em] shrink-0 items-center justify-center rounded-full text-[0.85em] font-semibold text-white",
                        AVATARS[i],
                      )}
                    >
                      {t(`lanes.${lane}.initials`)}
                    </span>
                    <span className="hidden min-w-0 @2xl:block">
                      <span className="block truncate font-medium">{t(`lanes.${lane}.name`)}</span>
                      <span className="text-muted-foreground block truncate text-[0.85em]">
                        {t(`lanes.${lane}.skills`)}
                      </span>
                    </span>
                  </div>
                  <div
                    data-scene={i === 0 ? "track" : undefined}
                    className="relative bg-[linear-gradient(to_right,var(--color-border)_1px,transparent_1px)] bg-[length:calc(100%/9)_100%]"
                  >
                    {JOBS.filter((j) => j.lane === i).map(block)}
                  </div>
                </div>
              ))}
              {/* The current time */}
              <div className="pointer-events-none absolute inset-y-0 right-0 left-[var(--label)]">
                <div data-scene="now" className="bg-primary absolute inset-y-0 w-[2px]" style={{ left: now }}>
                  <span className="bg-primary text-primary-foreground absolute -top-[0.1em] left-1/2 -translate-x-1/2 rounded-[0.3em] px-[0.35em] text-[0.75em] font-semibold whitespace-nowrap">
                    {t("now")}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Unscheduled queue */}
          <aside className="border-border bg-muted/30 hidden w-[15.5em] shrink-0 flex-col gap-[0.6em] border-l p-[0.8em] @3xl:flex">
            <div className="flex items-center justify-between">
              <span className="font-semibold">{t("queue")}</span>
              <Stack className="text-muted-foreground font-mono">
                <span data-scene="count-3">3</span>
                <span data-scene="count-2" className="opacity-0">
                  2
                </span>
              </Stack>
            </div>
            {QUEUE.map((q) => (
              <div
                key={q.id}
                data-scene={q.id === "q1" ? "queue-card" : "queue-rest"}
                className="border-border bg-card relative rounded-[0.6em] border p-[0.6em] shadow-sm"
              >
                <div className="flex items-center justify-between gap-[0.4em]">
                  <span className="text-muted-foreground font-mono text-[0.8em]">{q.number}</span>
                  <Chip className={PRIORITY[q.priority]}>{t(`priority.${q.priority}`)}</Chip>
                </div>
                <p className="mt-[0.2em] truncate font-semibold">{t(`jobs.${q.id}.title`)}</p>
                <p className="text-muted-foreground truncate text-[0.9em]">
                  {t(`jobs.${q.id}.customer`)} · {q.hours}
                </p>
                {q.id === "q1" ? (
                  <span
                    data-scene="queue-pulse"
                    className="ring-primary pointer-events-none absolute -inset-[0.2em] rounded-[0.75em] opacity-0 ring-[0.15em]"
                  />
                ) : null}
              </div>
            ))}
          </aside>
        </div>

        {/* SLA toast */}
        <div className="border-border bg-card/95 absolute right-[0.9em] bottom-[0.9em] w-[16.5em] rounded-[0.7em] border p-[0.7em] shadow-xl backdrop-blur @max-md:hidden">
          <p className="text-muted-foreground text-[0.85em]">
            <span className="font-mono">JOB-000142</span> · {t("sla")}
          </p>
          <Stack className="mt-[0.2em] font-semibold">
            <span
              data-scene="toast-due"
              className="flex items-center gap-[0.4em] text-amber-800 dark:text-amber-200"
            >
              <svg
                viewBox="0 0 16 16"
                className="size-[1em] shrink-0"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <circle cx="8" cy="8" r="6.5" />
                <path d="M8 4.5V8l2.5 1.5" />
              </svg>
              <span>
                {t("dueIn")} <span data-scene="sla-minutes">{SLA_MINUTES}</span> {t("minutes")}
              </span>
            </span>
            <span
              data-scene="toast-ok"
              className="flex items-center gap-[0.4em] text-emerald-800 opacity-0 dark:text-emerald-200"
            >
              <svg
                viewBox="0 0 16 16"
                className="size-[1em] shrink-0"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path d="M3.5 8.5l3 3 6-7" />
              </svg>
              <span className="truncate">{t("onTrack")}</span>
            </span>
          </Stack>
          <p
            data-scene="toast-assigned"
            className="text-muted-foreground mt-[0.15em] truncate text-[0.85em] opacity-0"
          >
            {t("assigned")}
          </p>
        </div>
      </div>
    </div>
  );
}
