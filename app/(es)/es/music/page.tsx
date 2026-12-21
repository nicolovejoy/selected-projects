import { CategoryView, categoryMetadata } from "@/components/pages/category";

export function generateMetadata() {
  return categoryMetadata("music", "es");
}

export default function Page() {
  return <CategoryView category="music" locale="es" />;
}
