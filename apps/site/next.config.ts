import createMDX from "@next/mdx";
import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

// FieldOps Site (PRD §12): a static export served by nginx (infra/site). Every page is rendered at build time in
// English (/) and Bahasa Indonesia (/id); the only server calls go to FieldOps Web through the site's nginx.
const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");
const withMDX = createMDX({});

const config: NextConfig = {
  output: "export",
  trailingSlash: false,
  images: { unoptimized: true },
  pageExtensions: ["ts", "tsx", "md", "mdx"],
  poweredByHeader: false,
  typedRoutes: false,
  agentRules: false,
  experimental: { globalNotFound: true },
};

export default withNextIntl(withMDX(config));
