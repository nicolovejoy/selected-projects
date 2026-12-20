import { ConnectView, connectMetadata } from "@/components/pages/forms";

export const metadata = connectMetadata("es");

export default function Page() {
  return <ConnectView locale="es" />;
}
