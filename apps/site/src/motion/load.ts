"use client";

// How the site loads GSAP (SITE-02, SITE-08). Every animated scene renders a complete still frame on the server;
// that frame is what visitors who prefer reduced motion keep. For everyone else GSAP is imported only once the page
// is idle (hero, counters) or when a scroll scene comes near the viewport (ScrollTrigger), so the 170 KB budget
// for what Home needs to render and hydrate isn't spent on motion. e2e/budget.spec.ts measures both.

export function prefersReducedMotion(): boolean {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** Runs `fn` after the load event, when the browser is idle (or after `timeout` ms at the latest). */
export function whenIdle(fn: () => void, timeout = 1500): () => void {
  let cancelled = false;
  let handle: number | undefined;
  // Safari has no requestIdleCallback: fall back to a short timeout.
  const idle = (window as Partial<Window>).requestIdleCallback?.bind(window);
  const run = () => {
    if (cancelled) return;
    handle = idle
      ? idle(() => !cancelled && fn(), { timeout })
      : window.setTimeout(() => !cancelled && fn(), 200);
  };
  if (document.readyState === "complete") run();
  else window.addEventListener("load", run, { once: true });
  return () => {
    cancelled = true;
    window.removeEventListener("load", run);
    if (handle !== undefined) {
      (window as Partial<Window>).cancelIdleCallback?.(handle);
      window.clearTimeout(handle);
    }
  };
}

/** Calls `fn` once `el` comes within `margin` of the viewport. */
export function whenNear(el: Element, fn: () => void, margin = "50% 0px"): () => void {
  const io = new IntersectionObserver(
    (entries) => {
      if (entries.some((e) => e.isIntersecting)) {
        io.disconnect();
        fn();
      }
    },
    { rootMargin: margin },
  );
  io.observe(el);
  return () => io.disconnect();
}

/** GSAP core, in its own chunk. */
export async function loadGsap() {
  const { gsap } = await import("gsap");
  return gsap;
}

/** GSAP with ScrollTrigger registered, for scroll scenes. */
export async function loadScrollTrigger() {
  const [{ gsap }, { ScrollTrigger }] = await Promise.all([import("gsap"), import("gsap/ScrollTrigger")]);
  gsap.registerPlugin(ScrollTrigger);
  return { gsap, ScrollTrigger };
}
