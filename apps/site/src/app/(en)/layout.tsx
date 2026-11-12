import type { ReactNode } from "react";
import { SiteDocument } from "@/components/shell/document";
import { rootMetadata, rootViewport } from "@/lib/root-metadata";

// The English root layout. Each language has its own root layout so <html lang> is right at build time.
export const metadata = rootMetadata("en");
export const viewport = rootViewport;

export default function Layout({ children }: { children: ReactNode }) {
  return <SiteDocument locale="en">{children}</SiteDocument>;
}
