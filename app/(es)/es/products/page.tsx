import { CategoryView, categoryMetadata } from "@/components/pages/category";

export function generateMetadata() {
  return categoryMetadata("products", "es");
}

export default function Page() {
  return <CategoryView category="products" locale="es" />;
}
