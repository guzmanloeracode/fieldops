import type { gsap as Gsap } from "gsap";
import type { ScrollTrigger as ST } from "gsap/ScrollTrigger";

// The job lifecycle story (SITE-02) on wide screens: the section switches to a two-column layout (steps on the
// left, a sticky picture on the right), ScrollTrigger marks the step at the middle of the screen as active, swaps
// the picture and fills the progress rail. Narrow screens and reduced motion keep the plain list the server
// rendered; gsap.matchMedia reverts everything when the query stops matching.

type G = typeof Gsap;

export function playLifecycle(root: HTMLElement, gsap: G, ScrollTrigger: typeof ST): () => void {
  const mm = gsap.matchMedia();
  mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
    root.dataset.motion = "on";
    const steps = Array.from(root.querySelectorAll<HTMLElement>("[data-step]"));
    const visuals = Array.from(root.querySelectorAll<HTMLElement>("[data-visual]"));
    const rail = root.querySelector<HTMLElement>("[data-rail]");
    let active = -1;
    const setActive = (i: number) => {
      if (i === active) return;
      const prev = active;
      active = i;
      steps.forEach((s, j) => s.toggleAttribute("data-active", j === i));
      visuals.forEach((v, j) => {
        if (j === i) {
          gsap.fromTo(
            v,
            { autoAlpha: 0, y: prev < i ? 28 : -28, scale: 0.985 },
            { autoAlpha: 1, y: 0, scale: 1, duration: 0.55, ease: "power3.out", overwrite: true },
          );
        } else if (j === prev) {
          gsap.to(v, {
            autoAlpha: 0,
            y: prev < i ? -20 : 20,
            duration: 0.35,
            ease: "power2.in",
            overwrite: true,
          });
        } else {
          gsap.set(v, { autoAlpha: 0 });
        }
      });
    };
    ScrollTrigger.refresh();
    steps.forEach((step, i) =>
      ScrollTrigger.create({
        trigger: step,
        start: "top 55%",
        end: "bottom 55%",
        onToggle: (self) => self.isActive && setActive(i),
      }),
    );
    if (rail) {
      gsap.fromTo(
        rail,
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: "none",
          scrollTrigger: {
            trigger: steps[0],
            endTrigger: steps.at(-1),
            start: "top 55%",
            end: "bottom 55%",
            scrub: 0.4,
          },
        },
      );
    }
    setActive(0);
    return () => {
      root.dataset.motion = "off";
      steps.forEach((s) => s.removeAttribute("data-active"));
      gsap.set(visuals, { clearProps: "all" });
    };
  });
  return () => mm.revert();
}
