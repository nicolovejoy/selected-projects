import { SignInView, signinMetadata } from "@/components/pages/forms";

export function generateMetadata() {
  return signinMetadata("en");
}

export default function Page({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  return <SignInView searchParams={searchParams} locale="en" />;
}
