import { CategoryView, categoryMetadata } from "@/components/pages/category";

export function generateMetadata() {
  return categoryMetadata("tools", "es");
}

export default function Page() {
  return <CategoryView category="tools" locale="es" />;
}
