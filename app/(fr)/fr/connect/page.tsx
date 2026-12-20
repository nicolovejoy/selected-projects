import { ConnectView, connectMetadata } from "@/components/pages/forms";

export function generateMetadata() {
  return connectMetadata("fr");
}

export default function Page() {
  return <ConnectView locale="fr" />;
}
