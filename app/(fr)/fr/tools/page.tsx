import { CategoryView, categoryMetadata } from "@/components/pages/category";

export function generateMetadata() {
  return categoryMetadata("tools", "fr");
}

export default function Page() {
  return <CategoryView category="tools" locale="fr" />;
}
