import { ConnectView, connectMetadata } from "@/components/pages/forms";

export function generateMetadata() {
  return connectMetadata("en");
}

export default function Page() {
  return <ConnectView locale="en" />;
}
