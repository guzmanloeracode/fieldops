import { getTranslations } from "next-intl/server";
import { Section, SectionHeading } from "@/components/ui/layout";
import { Shot, type ShotName } from "@/components/ui/shot";
import type { Locale } from "@/i18n/locales";
import { LifecycleMotion } from "./motion";

// The job lifecycle story (SITE-02). Server-rendered as a plain list where every step carries its picture; on wide
// screens with motion allowed, src/motion/scenes/lifecycle.ts sets data-motion="on": the pictures move into one
// sticky panel and ScrollTrigger advances the active step as the visitor scrolls.

const STEPS: { key: string; shot: ShotName }[] = [
  { key: "request", shot: "portal" },
  { key: "schedule", shot: "schedule" },
  { key: "onsite", shot: "technician-my-day" },
  { key: "complete", shot: "technician-job" },
  { key: "invoice", shot: "invoice" },
  { key: "paid", shot: "portal-billing" },
];

export async function Lifecycle({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale, namespace: "home.lifecycle" });
  return (
    <Section id="lifecycle" labelledBy="lifecycle-title">
      <SectionHeading
        id="lifecycle-title"
        eyebrow={t("eyebrow")}
        title={t("title")}
        lead={t("lead")}
        align="center"
      />
      <LifecycleMotion>
        <div className="mt-14 group-data-[motion=on]/life:grid group-data-[motion=on]/life:grid-cols-[1fr_1.15fr] group-data-[motion=on]/life:gap-16">
          <ol className="relative space-y-16 group-data-[motion=on]/life:space-y-0">
            <span
              aria-hidden
              className="bg-border absolute top-2 bottom-2 left-[1.1875rem] hidden w-px group-data-[motion=on]/life:block"
            >
              <span data-rail className="bg-primary block h-full w-full origin-top scale-y-0" />
            </span>
            {STEPS.map((step, i) => (
              <li
                key={step.key}
                data-step
                className="group/step relative grid gap-8 md:grid-cols-2 md:items-center group-data-[motion=on]/life:flex group-data-[motion=on]/life:min-h-[62vh] group-data-[motion=on]/life:items-center"
              >
                <div className="relative pl-14">
                  <span
                    aria-hidden
                    className="border-border bg-background text-muted-foreground group-data-[active]/step:border-primary group-data-[active]/step:bg-primary group-data-[active]/step:text-primary-foreground absolute top-0 left-0 flex size-10 items-center justify-center rounded-full border-2 font-mono text-sm font-semibold transition-colors"
                  >
                    {i + 1}
                  </span>
                  <p className="text-muted-foreground text-sm font-medium">
                    {t("step", { n: i + 1, total: STEPS.length })}
                  </p>
                  <h3 className="text-display-3 group-data-[active]/step:text-primary mt-1 font-semibold tracking-tight transition-colors">
                    {t(`steps.${step.key}.title`)}
                  </h3>
                  <p className="text-muted-foreground mt-3 max-w-md text-lg text-pretty">
                    {t(`steps.${step.key}.body`)}
                  </p>
                </div>
                <div className="group-data-[motion=on]/life:hidden">
                  <Shot
                    name={step.shot}
                    alt={t(`steps.${step.key}.alt`)}
                    sizes="(min-width: 768px) 560px, 100vw"
                  />
                </div>
              </li>
            ))}
          </ol>
          <div className="hidden group-data-[motion=on]/life:block">
            <div className="sticky top-24 flex h-[calc(100vh-8rem)] items-center">
              <div className="relative h-[70%] w-full">
                {STEPS.map((step) => (
                  <div
                    key={step.key}
                    data-visual
                    className="invisible absolute inset-0 flex items-center justify-center opacity-0"
                  >
                    <Shot
                      name={step.shot}
                      alt={t(`steps.${step.key}.alt`)}
                      sizes="(min-width: 1024px) 620px, 1px"
                      className="w-full"
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </LifecycleMotion>
    </Section>
  );
}
