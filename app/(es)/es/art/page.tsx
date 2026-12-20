import { CategoryView, categoryMetadata } from "@/components/pages/category";

export const metadata = categoryMetadata("art", "es");

export default function Page() {
  return <CategoryView category="art" locale="es" />;
}
