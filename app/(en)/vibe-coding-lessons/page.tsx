import { LessonsView, plainMetadata } from "@/components/pages/simple";

export function generateMetadata() {
  return plainMetadata("lessons", "en");
}

export default function Page() {
  return <LessonsView locale="en" />;
}
