import HomePage from "@/components/HomePage";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata("id");

export default function Page() {
  return <HomePage lang="id" />;
}
