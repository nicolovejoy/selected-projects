import { DocView, plainMetadata } from "@/components/pages/simple";

export function generateMetadata() {
  return plainMetadata("about", "fr");
}

export default function Page() {
  return <DocView doc="about" locale="fr" />;
}
