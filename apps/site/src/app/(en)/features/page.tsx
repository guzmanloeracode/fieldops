import FeaturesView from "@/views/features";
import { routeMetadata } from "@/lib/seo";

export default function Page() {
  return <FeaturesView locale="en" />;
}

export function generateMetadata() {
  return routeMetadata("en", "features");
}
