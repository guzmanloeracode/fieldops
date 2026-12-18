import type { MDXComponents } from "mdx/types";
import { Children, isValidElement, type ComponentProps, type ReactNode } from "react";
import { Shot } from "@/components/ui/shot";
import { cn } from "@/lib/cn";

// Elements MDX renders with: the blog's articles (through mdx-components.tsx) and the changelog's release notes
// (src/views/changelog.tsx). Typography is set here with the shared tokens, so it follows light and dark themes
// without a prose plugin, and nothing here ships JavaScript.

function textOf(node: ReactNode): string {
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(textOf).join("");
  if (isValidElement<{ children?: ReactNode }>(node)) return textOf(node.props.children);
  return "";
}

/** "Pause the clock — fairly" → "pause-the-clock-fairly" (heading anchors). */
export function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function Heading({ level, children }: { level: 2 | 3; children?: ReactNode }) {
  const id = slugify(textOf(children));
  const Tag = level === 2 ? "h2" : "h3";
  return (
    <Tag
      id={id}
      className={cn(
        "text-foreground scroll-mt-24 font-semibold tracking-tight text-balance",
        level === 2 ? "text-display-3 mt-12 mb-4" : "mt-9 mb-3 text-lg",
      )}
    >
      {children}
    </Tag>
  );
}

function Anchor({ href = "", children, ...rest }: ComponentProps<"a">) {
  const external = /^https?:\/\//.test(href);
  return (
    <a
      href={href}
      {...rest}
      {...(external ? { rel: "noreferrer" } : {})}
      className="text-primary decoration-primary/40 hover:decoration-primary font-medium underline underline-offset-4"
    >
      {children}
    </a>
  );
}

/** A highlighted aside in an article: a tip, a note on how FieldOps does it, or a caveat. */
export function Callout({ title, children }: { title?: string; children: ReactNode }) {
  return (
    <aside className="border-primary/60 bg-accent/50 my-8 rounded-r-lg border-l-4 px-5 py-4">
      {title ? <p className="text-foreground mb-1 font-semibold">{title}</p> : null}
      <div className="text-foreground/90 [&>p]:mt-0 [&>p+p]:mt-3 [&>ul]:mt-2">{children}</div>
    </aside>
  );
}

/** A screenshot inside an article, wider than the text column on large screens. */
function ArticleShot(props: ComponentProps<typeof Shot>) {
  return (
    <Shot
      sizes="(min-width: 1024px) 860px, 100vw"
      {...props}
      className={cn("my-10 lg:-mx-16", props.className)}
    />
  );
}

export const mdxComponents: MDXComponents = {
  h2: ({ children }) => <Heading level={2}>{children}</Heading>,
  h3: ({ children }) => <Heading level={3}>{children}</Heading>,
  p: ({ children }) => <p className="text-foreground/90 mt-5 leading-7">{children}</p>,
  a: Anchor,
  ul: ({ children }) => (
    <ul className="marker:text-muted-foreground text-foreground/90 mt-5 list-disc space-y-2 pl-6 leading-7">
      {children}
    </ul>
  ),
  ol: ({ children }) => (
    <ol className="marker:text-muted-foreground text-foreground/90 mt-5 list-decimal space-y-2 pl-6 leading-7">
      {children}
    </ol>
  ),
  li: ({ children }) => <li className="pl-1 [&>p]:mt-2">{children}</li>,
  strong: ({ children }) => <strong className="text-foreground font-semibold">{children}</strong>,
  em: ({ children }) => <em className="italic">{children}</em>,
  blockquote: ({ children }) => (
    <blockquote className="border-border text-muted-foreground mt-6 border-l-4 pl-5 italic">
      {children}
    </blockquote>
  ),
  hr: () => <hr className="border-border my-10" />,
  code: ({ children }) => (
    <code className="bg-muted text-foreground rounded px-1.5 py-0.5 font-mono text-[0.875em]">
      {children}
    </code>
  ),
  // Focusable so a code block that scrolls sideways can be scrolled with the keyboard (WCAG 2.1.1).
  pre: ({ children }) => (
    <pre
      tabIndex={0}
      className="border-border bg-muted/60 text-foreground mt-6 overflow-x-auto rounded-xl border p-4 text-sm leading-6 [&_code]:bg-transparent [&_code]:p-0 [&_code]:text-[1em]"
    >
      {Children.toArray(children)}
    </pre>
  ),
  Callout,
  Shot: ArticleShot,
};
