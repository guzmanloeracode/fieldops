import BlogIndexView from "@/views/blog";
import { routeMetadata } from "@/lib/seo";

export default function Page() {
  return <BlogIndexView locale="en" />;
}

export function generateMetadata() {
  return routeMetadata("en", "blog");
}
