import PricingView from "@/views/pricing";
import { routeMetadata } from "@/lib/seo";

export default function Page() {
  return <PricingView locale="id" />;
}

export function generateMetadata() {
  return routeMetadata("id", "pricing");
}
