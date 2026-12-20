import { CategoryView, categoryMetadata } from "@/components/pages/category";

export const metadata = categoryMetadata("music", "es");

export default function Page() {
  return <CategoryView category="music" locale="es" />;
}
