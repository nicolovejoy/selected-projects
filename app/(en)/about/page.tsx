import { DocView, plainMetadata } from "@/components/pages/simple";

export function generateMetadata() {
  return plainMetadata("about", "en");
}

export default function Page() {
  return <DocView doc="about" locale="en" />;
}
