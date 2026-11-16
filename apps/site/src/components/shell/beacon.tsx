"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

// Privacy-friendly page views (SITE-10, ADR 025). Each page view posts its path to /api/hit (and, on the first page
// only, the referring page, of which the server keeps just the host) as a plain-text keepalive request, which needs
// no CORS preflight and survives the visitor leaving the page. No cookie, no storage, no identifier; nothing
// is sent when the browser asks not to be tracked (Do Not Track, Global Privacy Control) or is automated.
let first = true;

export function Beacon() {
  const pathname = usePathname();
  useEffect(() => {
    if (!pathname) return;
    const nav = navigator as Navigator & { globalPrivacyControl?: boolean };
    if (nav.webdriver || nav.doNotTrack === "1" || nav.globalPrivacyControl) return;
    const body = JSON.stringify({ p: pathname, r: first ? document.referrer || undefined : undefined });
    first = false;
    // Counting a view never gets in the way of the page.
    fetch("/api/hit", {
      method: "POST",
      body,
      keepalive: true,
      headers: { "Content-Type": "text/plain" },
    }).catch(() => undefined);
  }, [pathname]);
  return null;
}
