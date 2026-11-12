import ContactView from "@/views/contact";
import { routeMetadata } from "@/lib/seo";

export default function Page() {
  return <ContactView locale="id" kind="demo" />;
}

export function generateMetadata() {
  return routeMetadata("id", "demo");
}
