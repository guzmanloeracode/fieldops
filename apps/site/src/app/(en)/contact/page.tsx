import ContactView from "@/views/contact";
import { routeMetadata } from "@/lib/seo";

export default function Page() {
  return <ContactView locale="en" kind="contact" />;
}

export function generateMetadata() {
  return routeMetadata("en", "contact");
}
