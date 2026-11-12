import UseCaseView from "@/views/use-case";
import { routeMetadata } from "@/lib/seo";

export default function Page() {
  return <UseCaseView locale="en" useCase="property" />;
}

export function generateMetadata() {
  return routeMetadata("en", "useCasesProperty");
}
