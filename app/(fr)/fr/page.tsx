import { HomeView, plainMetadata } from "@/components/pages/simple";

export function generateMetadata() {
  return plainMetadata("home", "fr");
}

export default function Page() {
  return <HomeView locale="fr" />;
}
