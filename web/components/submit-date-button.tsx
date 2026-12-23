"use client";

import { useFormStatus } from "react-dom";

export function SubmitDateButton() {
  const { pending } = useFormStatus();

  return (
    <button
      disabled={pending}
      className="h-11 w-24 rounded-lg bg-white font-semibold text-[#14304f] hover:bg-white/90 disabled:opacity-60"
    >
      {pending ? "Loading…" : "Show"}
    </button>
  );
}
