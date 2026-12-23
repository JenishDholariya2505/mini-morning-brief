"use client";

export default function ErrorPage() {
  return (
    <div role="alert">
      <h1 className="text-2xl font-semibold">The data could not be loaded</h1>
      <p className="mt-2">The server did not respond. Try again in a minute.</p>
      <button
        onClick={() => window.location.reload()}
        className="mt-4 h-10 rounded bg-ink px-4 font-medium text-page"
      >
        Try again
      </button>
    </div>
  );
}
