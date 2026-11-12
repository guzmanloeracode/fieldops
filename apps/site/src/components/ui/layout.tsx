import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

// Layout primitives shared by every page: a centered container, vertical section rhythm and a page header.

export function Container({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={cn("mx-auto w-full max-w-6xl px-4 sm:px-6", className)}>{children}</div>;
}

export function Section({
  id,
  className,
  children,
  labelledBy,
}: {
  id?: string;
  className?: string;
  children: ReactNode;
  labelledBy?: string;
}) {
  return (
    <section id={id} aria-labelledby={labelledBy} className={cn("py-16 sm:py-24", className)}>
      <Container>{children}</Container>
    </section>
  );
}

export function Eyebrow({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <p className={cn("text-primary text-sm font-semibold tracking-wide uppercase", className)}>{children}</p>
  );
}

/** A section heading with an optional eyebrow and lead paragraph. */
export function SectionHeading({
  id,
  eyebrow,
  title,
  lead,
  align = "left",
  className,
}: {
  id?: string;
  eyebrow?: ReactNode;
  title: ReactNode;
  lead?: ReactNode;
  align?: "left" | "center";
  className?: string;
}) {
  return (
    <div className={cn("max-w-3xl space-y-4", align === "center" && "mx-auto text-center", className)}>
      {eyebrow ? <Eyebrow>{eyebrow}</Eyebrow> : null}
      <h2 id={id} className="text-display-2 font-semibold tracking-tight text-balance">
        {title}
      </h2>
      {lead ? <p className="text-muted-foreground text-lg text-pretty">{lead}</p> : null}
    </div>
  );
}

/** The top of an inner page: breadcrumbs slot, eyebrow, the page's only h1, lead and actions. */
export function PageHeader({
  breadcrumbs,
  eyebrow,
  title,
  lead,
  actions,
  children,
}: {
  breadcrumbs?: ReactNode;
  eyebrow?: ReactNode;
  title: ReactNode;
  lead?: ReactNode;
  actions?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <header className="border-border/60 from-accent/40 border-b bg-gradient-to-b to-transparent">
      <Container className="space-y-6 pt-10 pb-14 sm:pt-14 sm:pb-20">
        {breadcrumbs}
        <div className="max-w-3xl space-y-5">
          {eyebrow ? <Eyebrow>{eyebrow}</Eyebrow> : null}
          <h1 className="text-display-1 font-semibold tracking-tight text-balance">{title}</h1>
          {lead ? <p className="text-muted-foreground text-lg text-pretty sm:text-xl">{lead}</p> : null}
          {actions ? <div className="flex flex-wrap gap-3 pt-2">{actions}</div> : null}
        </div>
        {children}
      </Container>
    </header>
  );
}

/** A label that marks sample or planned content, as the honesty rule asks (PRD §12). */
export function Tag({
  children,
  tone = "neutral",
}: {
  children: ReactNode;
  tone?: "neutral" | "primary" | "warning";
}) {
  const tones = {
    neutral: "border-border bg-muted text-muted-foreground",
    primary: "border-primary/30 bg-primary/10 text-primary",
    warning: "border-warning/40 bg-warning/15 text-foreground",
  };
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium",
        tones[tone],
      )}
    >
      {children}
    </span>
  );
}
