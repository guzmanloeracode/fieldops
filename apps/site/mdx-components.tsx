import type { MDXComponents } from "mdx/types";
import { mdxComponents } from "@/components/mdx";

// Required by @next/mdx in the App Router: the components every MDX file (blog articles) renders with.
export function useMDXComponents(components: MDXComponents): MDXComponents {
  return { ...mdxComponents, ...components };
}
