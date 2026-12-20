import { LessonsView, plainMetadata } from "@/components/pages/simple";

export function generateMetadata() {
  return plainMetadata("lessons", "fr");
}

export default function Page() {
  return <LessonsView locale="fr" />;
}
