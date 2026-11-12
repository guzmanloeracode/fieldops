import FeatureView from "@/views/feature";
import { routeMetadata } from "@/lib/seo";

export default function Page() {
  return <FeatureView locale="en" feature="ai" />;
}

export function generateMetadata() {
  return routeMetadata("en", "featuresAi");
}
