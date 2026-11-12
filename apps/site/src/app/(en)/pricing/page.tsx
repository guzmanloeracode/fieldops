import PricingView from "@/views/pricing";
import { routeMetadata } from "@/lib/seo";

export default function Page() {
  return <PricingView locale="en" />;
}

export function generateMetadata() {
  return routeMetadata("en", "pricing");
}
