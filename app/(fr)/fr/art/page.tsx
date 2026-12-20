import { CategoryView, categoryMetadata } from "@/components/pages/category";

export function generateMetadata() {
  return categoryMetadata("art", "fr");
}

export default function Page() {
  return <CategoryView category="art" locale="fr" />;
}
