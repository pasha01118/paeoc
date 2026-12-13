import Link from "next/link";
import IntegrationGallery from "./IntegrationGallery";

export default function IntegrationsPage() {
  return <main className="mx-auto max-w-6xl space-y-5 px-4 py-6 sm:px-8">
    <Link href="/" className="inline-flex min-h-12 items-center text-violet">Dashboard</Link>
    <h1 className="text-2xl font-semibold">Integrations</h1>
    <IntegrationGallery />
  </main>;
}
