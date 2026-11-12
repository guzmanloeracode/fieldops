import FeatureView from "@/views/feature";
import { routeMetadata } from "@/lib/seo";

export default function Page() {
  return <FeatureView locale="id" feature="payments" />;
}

export function generateMetadata() {
  return routeMetadata("id", "featuresPayments");
}
