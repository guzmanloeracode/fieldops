import LegalView from "@/views/legal";
import { routeMetadata } from "@/lib/seo";

export default function Page() {
  return <LegalView locale="en" doc="terms" />;
}

export function generateMetadata() {
  return routeMetadata("en", "terms");
}
