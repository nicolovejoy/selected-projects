import { ConnectView, connectMetadata } from "@/components/pages/forms";

export function generateMetadata() {
  return connectMetadata("es");
}

export default function Page() {
  return <ConnectView locale="es" />;
}
