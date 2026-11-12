import UseCaseView from "@/views/use-case";
import { routeMetadata } from "@/lib/seo";

export default function Page() {
  return <UseCaseView locale="id" useCase="cleaning" />;
}

export function generateMetadata() {
  return routeMetadata("id", "useCasesCleaning");
}
