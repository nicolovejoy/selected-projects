import { HomeView, plainMetadata } from "@/components/pages/simple";

export function generateMetadata() {
  return plainMetadata("home", "es");
}

export default function Page() {
  return <HomeView locale="es" />;
}
