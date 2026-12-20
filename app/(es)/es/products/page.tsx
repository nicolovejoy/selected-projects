import { CategoryView, categoryMetadata } from "@/components/pages/category";

export const metadata = categoryMetadata("products", "es");

export default function Page() {
  return <CategoryView category="products" locale="es" />;
}
