import HomeView from "@/views/home";
import { routeMetadata } from "@/lib/seo";

export default function Page() {
  return <HomeView locale="id" />;
}

export function generateMetadata() {
  return routeMetadata("id", "home");
}
