import FeaturesView from "@/views/features";
import { routeMetadata } from "@/lib/seo";

export default function Page() {
  return <FeaturesView locale="id" />;
}

export function generateMetadata() {
  return routeMetadata("id", "features");
}
