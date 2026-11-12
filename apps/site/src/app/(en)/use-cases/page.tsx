import UseCasesView from "@/views/use-cases";
import { routeMetadata } from "@/lib/seo";

export default function Page() {
  return <UseCasesView locale="en" />;
}

export function generateMetadata() {
  return routeMetadata("en", "useCases");
}
