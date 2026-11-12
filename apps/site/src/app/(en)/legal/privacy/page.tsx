import LegalView from "@/views/legal";
import { routeMetadata } from "@/lib/seo";

export default function Page() {
  return <LegalView locale="en" doc="privacy" />;
}

export function generateMetadata() {
  return routeMetadata("en", "privacy");
}
