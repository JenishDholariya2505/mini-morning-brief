import Link from "next/link";
import { PageHeader } from "@/components/page-header";

export default function NotFoundPage() {
  return (
    <>
      <PageHeader title="Page not found" />
      <main className="container-page pt-6 pb-12 text-lg">
        <p>This address does not exist in Mini Morning Brief.</p>
        <Link href="/" className="mt-3 inline-block text-accent underline">
          Show the latest brief
        </Link>
      </main>
    </>
  );
}
