import { cn } from "@/lib/cn";
import shots from "@/lib/shots.json";

// A real FieldOps screenshot (scripts/shots.mjs) in a browser or phone frame. Width and height are set so the page
// never shifts when the image arrives (SITE-08); below the fold it loads lazily.
export type ShotName = keyof typeof shots;

export function Shot({
  name,
  alt,
  priority = false,
  sizes,
  className,
  caption,
}: {
  name: ShotName;
  alt: string;
  priority?: boolean;
  /** The `sizes` attribute; defaults to the container width on large screens. */
  sizes?: string;
  className?: string;
  caption?: string;
}) {
  const s = shots[name];
  const portrait = s.height > s.width;
  const [small, large] = s.widths as [number, number];
  const img = (
    <img
      src={`/shots/${name}-${large}.webp`}
      srcSet={`/shots/${name}-${small}.webp ${small}w, /shots/${name}-${large}.webp ${large}w`}
      sizes={sizes ?? (portrait ? "(min-width: 1024px) 300px, 70vw" : "(min-width: 1152px) 1100px, 100vw")}
      width={s.width}
      height={s.height}
      alt={alt}
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : undefined}
      decoding="async"
      className="block h-auto w-full"
    />
  );
  return (
    <figure className={cn(portrait ? "mx-auto max-w-[300px]" : "", className)}>
      {portrait ? (
        <div className="border-foreground/10 bg-foreground/90 rounded-[2.2rem] border p-2.5 shadow-xl">
          <div className="overflow-hidden rounded-[1.7rem]">{img}</div>
        </div>
      ) : (
        <div className="border-border bg-card overflow-hidden rounded-xl border shadow-xl shadow-black/5">
          <div className="border-border bg-muted/60 flex items-center gap-1.5 border-b px-3 py-2" aria-hidden>
            <span className="size-2.5 rounded-full bg-red-400/70" />
            <span className="size-2.5 rounded-full bg-amber-400/70" />
            <span className="size-2.5 rounded-full bg-emerald-400/70" />
          </div>
          {img}
        </div>
      )}
      {caption ? (
        <figcaption className="text-muted-foreground mt-3 text-center text-sm">{caption}</figcaption>
      ) : null}
    </figure>
  );
}
