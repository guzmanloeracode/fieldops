"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { loadGsap, loadScrollTrigger, prefersReducedMotion, whenIdle, whenNear } from "@/motion/load";

// The Home page's only client components: thin wrappers that load GSAP and a scene after the page is idle (board,
// counters) or when the scene comes near (lifecycle, which also needs ScrollTrigger). Their children are server
// rendered; with prefers-reduced-motion nothing loads and the still frames stay.

function useReducedMotionStop(stop: () => void) {
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onChange = () => mq.matches && stop();
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, [stop]);
}

export function BoardMotion({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const stopRef = useRef<() => void>(() => {});
  useEffect(() => {
    const root = ref.current;
    if (!root || prefersReducedMotion()) return;
    let cancelled = false;
    const cancel = whenIdle(() => {
      void Promise.all([loadGsap(), import("@/motion/scenes/dispatch-board")]).then(([gsap, scene]) => {
        if (!cancelled) stopRef.current = scene.playDispatchBoard(root, gsap);
      });
    });
    return () => {
      cancelled = true;
      cancel();
      stopRef.current();
    };
  }, []);
  useReducedMotionStop(() => stopRef.current());
  return (
    <div ref={ref} data-scene-root="board">
      {children}
    </div>
  );
}

export function CountersMotion({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const root = ref.current;
    if (!root || prefersReducedMotion()) return;
    let cancelled = false;
    let stop = () => {};
    const cancel = whenIdle(() => {
      void Promise.all([loadGsap(), import("@/motion/scenes/counters")]).then(([gsap, scene]) => {
        if (!cancelled) stop = scene.playCounters(root, gsap);
      });
    });
    return () => {
      cancelled = true;
      cancel();
      stop();
    };
  }, []);
  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}

export function LifecycleMotion({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const root = ref.current;
    if (!root || prefersReducedMotion()) return;
    let cancelled = false;
    let stop = () => {};
    let cancelNear = () => {};
    const wide = window.matchMedia("(min-width: 1024px)");
    const start = () => {
      cancelNear = whenNear(root, () => {
        void Promise.all([loadScrollTrigger(), import("@/motion/scenes/lifecycle")]).then(
          ([{ gsap, ScrollTrigger }, scene]) => {
            if (!cancelled) stop = scene.playLifecycle(root, gsap, ScrollTrigger);
          },
        );
      });
    };
    // Narrow screens keep the plain list and never load ScrollTrigger, unless the window grows.
    const onChange = () => {
      if (wide.matches) {
        wide.removeEventListener("change", onChange);
        start();
      }
    };
    if (wide.matches) start();
    else wide.addEventListener("change", onChange);
    return () => {
      cancelled = true;
      cancelNear();
      wide.removeEventListener("change", onChange);
      stop();
    };
  }, []);
  return (
    <div ref={ref} data-motion="off" className="group/life">
      {children}
    </div>
  );
}
