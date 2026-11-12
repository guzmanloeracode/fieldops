import LegalView from "@/views/legal";
import { routeMetadata } from "@/lib/seo";

export default function Page() {
  return <LegalView locale="id" doc="terms" />;
}

export function generateMetadata() {
  return routeMetadata("id", "terms");
}
