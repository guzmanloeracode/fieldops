import type { gsap as Gsap } from "gsap";

// The hero board's loop (SITE-02), about 13 s: an urgent job is dragged from the queue onto Rina's lane, FieldOps
// flags the overlap, the job moves to Luis's free slot and the conflict clears while its SLA timer counts down; then
// Tom's job advances from en route to completed. The loop ends exactly in the still frame the server rendered, so
// repeating never jumps. Positions are measured from the DOM, and the timeline is rebuilt when the board resizes.

type G = typeof Gsap;

export function playDispatchBoard(root: HTMLElement, gsap: G): () => void {
  const one = (name: string) => root.querySelector<HTMLElement>(`[data-scene="${name}"]`);
  const req = (name: string) => {
    const el = one(name);
    if (!el) throw new Error(`dispatch board: missing ${name}`);
    return el;
  };

  let tl: gsap.core.Timeline | null = null;
  let visible = true;

  const touched = () =>
    [
      "incoming",
      "queue-card",
      "queue-rest",
      "queue-pulse",
      "conflict-ring",
      "incoming-ring",
      "chip-ok",
      "chip-conflict",
      "count-3",
      "count-2",
      "toast-due",
      "toast-ok",
      "toast-assigned",
      "status-enRoute",
      "status-inProgress",
      "status-completed",
      "progress",
      "now",
    ].flatMap((name) => Array.from(root.querySelectorAll<HTMLElement>(`[data-scene="${name}"]`)));

  const build = () => {
    const incoming = req("incoming");
    const track = req("track");
    const lanes = [0, 1, 2].map((i) => req(`lane-${i}`).getBoundingClientRect());
    const hour = track.getBoundingClientRect().width / 9;
    const b = incoming.getBoundingClientRect();
    const queueCard = one("queue-card");
    // The queue is hidden on narrow boards; the job then slides in from the right.
    const a = queueCard && queueCard.offsetWidth > 0 ? queueCard.getBoundingClientRect() : null;
    const queueShown = a !== null;

    // Rina's lane (index 1) at 11:30, half an hour earlier and one lane up from Luis's free slot.
    const conflict = { x: -0.5 * hour, y: lanes[1]!.top - lanes[2]!.top };
    const from = a ? { x: a.left - b.left, y: a.top - b.top } : { x: hour * 1.5, y: conflict.y };
    // The cards below the picked one slide up by its height plus the gap (transforms only: no layout shift).
    const rest = Array.from(root.querySelectorAll<HTMLElement>('[data-scene="queue-rest"]'));
    const lift = a && rest[0] ? rest[0].getBoundingClientRect().top - a.top : 0;
    const sla = { m: 48 };
    const slaEl = one("sla-minutes");
    const writeSla = () => {
      if (slaEl) slaEl.textContent = String(Math.round(sla.m));
    };

    const swap = (out: string, into: string, at: number) => {
      const o = one(out);
      const i = one(into);
      if (o) tl!.to(o, { opacity: 0, duration: 0.3 }, at);
      if (i) tl!.to(i, { opacity: 1, duration: 0.3 }, at);
    };

    tl = gsap.timeline({
      repeat: -1,
      repeatDelay: 1.4,
      defaults: { ease: "power2.inOut" },
      paused: !visible,
    });

    // The day moves on.
    tl.to(req("now"), { x: hour * 0.5, duration: 11, ease: "none" }, 0);
    // The SLA clock runs until the job is assigned.
    tl.to(sla, { m: 44, duration: 4.4, ease: "none", onUpdate: writeSla }, 0);

    // 1. The urgent job is picked up from the queue and dropped on Rina's lane: overlap.
    if (queueCard) tl.to(req("queue-pulse"), { opacity: 1, duration: 0.35 }, 0.5);
    tl.set(incoming, { x: from.x, y: from.y, opacity: 0, scale: 0.96, rotation: queueShown ? -2 : 0 }, 1.3);
    if (queueCard) tl.to(queueCard, { opacity: 0.4, duration: 0.25 }, 1.3);
    tl.to(incoming, { opacity: 1, duration: 0.2 }, 1.35);
    tl.to(
      incoming,
      { x: conflict.x, y: conflict.y, scale: 1, rotation: 0, duration: 1.1, ease: "power3.out" },
      1.35,
    );
    if (queueCard) {
      tl.to(queueCard, { opacity: 0, scale: 0.94, duration: 0.3 }, 2.2);
      if (rest.length) tl.to(rest, { y: -lift, duration: 0.45, stagger: 0.04 }, 2.25);
      swap("count-3", "count-2", 2.2);
    }
    tl.to([req("conflict-ring"), req("incoming-ring")], { opacity: 1, duration: 0.25, ease: "none" }, 2.45);
    swap("chip-ok", "chip-conflict", 2.45);

    // 2. Moved to Luis's free slot: the conflict clears and the job is on track.
    tl.to(incoming, { x: 0, y: 0, duration: 0.9 }, 3.7);
    tl.to([req("conflict-ring"), req("incoming-ring")], { opacity: 0, duration: 0.25, ease: "none" }, 4.15);
    swap("chip-conflict", "chip-ok", 4.3);
    swap("toast-due", "toast-ok", 4.5);
    tl.to(req("toast-assigned"), { opacity: 1, duration: 0.3 }, 4.5);

    // 3. Tom's job: en route → in progress → completed.
    swap("status-enRoute", "status-inProgress", 5.6);
    tl.to(req("progress"), { scaleX: 0.62, duration: 2.2, ease: "none" }, 5.6);
    swap("status-inProgress", "status-completed", 8);
    tl.to(req("progress"), { scaleX: 1, duration: 0.5 }, 7.8);

    // 4. Back to the still frame.
    const back = 10.4;
    tl.to(incoming, { opacity: 0, duration: 0.45 }, back);
    if (queueCard) {
      if (rest.length) tl.to(rest, { y: 0, duration: 0.45 }, back);
      tl.to(queueCard, { opacity: 1, scale: 1, duration: 0.4 }, back + 0.3);
      tl.to(req("queue-pulse"), { opacity: 0, duration: 0.3 }, back);
      swap("count-2", "count-3", back);
    }
    swap("toast-ok", "toast-due", back);
    tl.to(req("toast-assigned"), { opacity: 0, duration: 0.3 }, back);
    tl.to(sla, { m: 48, duration: 0.5, onUpdate: writeSla }, back);
    swap("status-completed", "status-enRoute", back + 0.2);
    tl.to(req("progress"), { scaleX: 0, duration: 0.5 }, back + 0.2);
    tl.to(req("now"), { x: 0, duration: 0.6 }, back);
  };

  const reset = () => {
    tl?.kill();
    tl = null;
    gsap.set(touched(), { clearProps: "all" });
    const slaEl = one("sla-minutes");
    if (slaEl) slaEl.textContent = "48";
  };

  build();

  // Pause while the board is off screen or the tab is hidden.
  const io = new IntersectionObserver(([entry]) => {
    visible = !!entry?.isIntersecting;
    if (visible && !document.hidden) tl?.resume();
    else tl?.pause();
  });
  io.observe(root);
  const onVisibility = () => (document.hidden || !visible ? tl?.pause() : tl?.resume());
  document.addEventListener("visibilitychange", onVisibility);

  // Rebuild on resize: positions are measured in pixels.
  let width = root.offsetWidth;
  let timer: number | undefined;
  const ro = new ResizeObserver(() => {
    if (root.offsetWidth === width) return;
    width = root.offsetWidth;
    window.clearTimeout(timer);
    timer = window.setTimeout(() => {
      reset();
      build();
    }, 200);
  });
  ro.observe(root);

  return () => {
    io.disconnect();
    ro.disconnect();
    window.clearTimeout(timer);
    document.removeEventListener("visibilitychange", onVisibility);
    reset();
  };
}
