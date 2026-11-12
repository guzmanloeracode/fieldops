import ChangelogView from "@/views/changelog";
import { routeMetadata } from "@/lib/seo";

export default function Page() {
  return <ChangelogView locale="en" />;
}

export function generateMetadata() {
  return routeMetadata("en", "changelog");
}
