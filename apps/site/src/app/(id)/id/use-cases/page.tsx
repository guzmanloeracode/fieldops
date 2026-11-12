import UseCasesView from "@/views/use-cases";
import { routeMetadata } from "@/lib/seo";

export default function Page() {
  return <UseCasesView locale="id" />;
}

export function generateMetadata() {
  return routeMetadata("id", "useCases");
}
