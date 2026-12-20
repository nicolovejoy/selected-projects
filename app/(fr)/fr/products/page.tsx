import { CategoryView, categoryMetadata } from "@/components/pages/category";

export function generateMetadata() {
  return categoryMetadata("products", "fr");
}

export default function Page() {
  return <CategoryView category="products" locale="fr" />;
}
