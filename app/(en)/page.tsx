import { HomeView, plainMetadata } from "@/components/pages/simple";

export function generateMetadata() {
  return plainMetadata("home", "en");
}

export default function Page() {
  return <HomeView locale="en" />;
}
