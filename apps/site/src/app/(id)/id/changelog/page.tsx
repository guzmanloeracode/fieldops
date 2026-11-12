import ChangelogView from "@/views/changelog";
import { routeMetadata } from "@/lib/seo";

export default function Page() {
  return <ChangelogView locale="id" />;
}

export function generateMetadata() {
  return routeMetadata("id", "changelog");
}
