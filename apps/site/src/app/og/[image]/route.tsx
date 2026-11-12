import { ImageResponse } from "next/og";
import { locales, type Locale } from "@/i18n/locales";
import { posts } from "@/lib/blog";
import { routeKeys, type RouteKey } from "@/lib/routes";
import { routeMeta } from "@/lib/seo";

// Open Graph images (SITE-04), one PNG per page and language, rendered at build time: /og/<locale>-<page>.png and
// /og/<locale>-post-<slug>.png for articles.
export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return locales.flatMap((locale) => [
    ...routeKeys.map((key) => ({ image: `${locale}-${key}.png` })),
    ...posts.map((p) => ({ image: `${locale}-post-${p.slug}.png` })),
  ]);
}

function describe(image: string): { title: string; description: string; label: string } {
  const [locale, ...rest] = image.replace(/\.png$/, "").split("-") as [Locale, ...string[]];
  const id = rest.join("-");
  if (id.startsWith("post-")) {
    const post = posts.find((p) => p.slug === id.slice(5));
    if (!post) throw new Error(`Unknown article ${id}`);
    return { title: post.title[locale], description: post.description[locale], label: "Blog" };
  }
  const meta = routeMeta(locale, id as RouteKey);
  return { ...meta, label: locale === "id" ? "Software layanan lapangan" : "Field service software" };
}

export async function GET(_req: Request, { params }: { params: Promise<{ image: string }> }) {
  const { image } = await params;
  const { title, description, label } = describe(image);
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: "64px 72px",
        background: "linear-gradient(135deg, #0b1424 0%, #0f2742 55%, #0b3a5c 100%)",
        color: "#f1f5f9",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
        <svg width="56" height="56" viewBox="0 0 32 32">
          <rect width="32" height="32" rx="8" fill="#2a83c4" />
          <path d="M9 23V9h13v3.2h-9.4v2.6h8.2V18h-8.2v5z" fill="white" />
          <circle cx="23" cy="21.5" r="2.6" fill="white" />
        </svg>
        <div style={{ fontSize: 34, fontWeight: 700 }}>FieldOps</div>
        <div
          style={{
            marginLeft: 12,
            fontSize: 22,
            color: "#7dd3fc",
            border: "1px solid rgba(125,211,252,0.4)",
            borderRadius: 999,
            padding: "6px 16px",
          }}
        >
          {label}
        </div>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
        <div
          style={{ fontSize: title.length > 40 ? 60 : 72, fontWeight: 700, lineHeight: 1.08, maxWidth: 1000 }}
        >
          {title}
        </div>
        <div style={{ fontSize: 28, lineHeight: 1.4, color: "#cbd5e1", maxWidth: 980 }}>{description}</div>
      </div>
      <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
        {["#38bdf8", "#34d399", "#fbbf24", "#a78bfa"].map((c, i) => (
          <div
            key={c}
            style={{ width: 120 - i * 18, height: 10, borderRadius: 5, background: c, opacity: 0.85 }}
          />
        ))}
        <div style={{ marginLeft: "auto", fontSize: 24, color: "#94a3b8" }}>getfieldops.tinggalpake.com</div>
      </div>
    </div>,
    { width: 1200, height: 630 },
  );
}
