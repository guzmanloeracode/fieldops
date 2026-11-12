import type { gsap as Gsap } from "gsap";

// The proof counters (SITE-02): the static HTML holds the real numbers. Once GSAP has loaded, counters that aren't
// on screen yet drop to zero and count up when they scroll into view; counters already visible are left alone, so
// nobody sees a number change backwards. The animated digits are aria-hidden; screen readers read a fixed copy.

type G = typeof Gsap;

export function playCounters(root: HTMLElement, gsap: G): () => void {
  const els = Array.from(root.querySelectorAll<HTMLElement>("[data-count]"));
  const rect = root.getBoundingClientRect();
  if (rect.top < window.innerHeight && rect.bottom > 0) return () => {};
  const tweens: gsap.core.Tween[] = [];
  for (const el of els) el.textContent = "0";
  const io = new IntersectionObserver(
    (entries) => {
      if (!entries.some((e) => e.isIntersecting)) return;
      io.disconnect();
      els.forEach((el, i) => {
        const to = Number(el.dataset.count);
        const n = { v: 0 };
        tweens.push(
          gsap.to(n, {
            v: to,
            duration: 1.4,
            delay: i * 0.12,
            ease: "power3.out",
            onUpdate: () => {
              el.textContent = String(Math.round(n.v));
            },
          }),
        );
      });
    },
    { threshold: 0.35 },
  );
  io.observe(root);
  return () => {
    io.disconnect();
    tweens.forEach((t) => t.kill());
    for (const el of els) el.textContent = el.dataset.count ?? "";
  };
}
