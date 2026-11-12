import BlogIndexView from "@/views/blog";
import { routeMetadata } from "@/lib/seo";

export default function Page() {
  return <BlogIndexView locale="id" />;
}

export function generateMetadata() {
  return routeMetadata("id", "blog");
}
