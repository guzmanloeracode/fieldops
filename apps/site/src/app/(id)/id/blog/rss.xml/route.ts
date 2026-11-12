import { rssResponse } from "@/components/blog/rss";

// The blog's RSS feed in Bahasa Indonesia, written at build time.
export const dynamic = "force-static";

export function GET() {
  return rssResponse("id");
}
