import { CategoryView, categoryMetadata } from "@/components/pages/category";

export const metadata = categoryMetadata("tools", "es");

export default function Page() {
  return <CategoryView category="tools" locale="es" />;
}
