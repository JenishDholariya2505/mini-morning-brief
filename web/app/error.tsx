"use client";

import { PageHeader } from "@/components/page-header";

export default function ErrorPage() {
  return (
    <>
      <PageHeader title="The data could not be loaded" />
      <main className="container-page pt-6 pb-12 text-lg" role="alert">
        <p>The server did not respond. Try again in a minute.</p>
        <button
          onClick={() => window.location.reload()}
          className="mt-4 h-11 rounded-lg bg-accent px-5 font-semibold text-on-accent hover:opacity-90"
        >
          Try again
        </button>
      </main>
    </>
  );
}
