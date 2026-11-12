import HomeView from "@/views/home";
import { routeMetadata } from "@/lib/seo";

export default function Page() {
  return <HomeView locale="en" />;
}

export function generateMetadata() {
  return routeMetadata("en", "home");
}
