"use client";

import { useActionState } from "react";
import { changeWatchlist } from "@/app/watchlist/actions";
import type { Instrument } from "@/lib/types";

interface WatchlistRowProps {
  instrument: Instrument;
  isWatched: boolean;
}

export function WatchlistRow({ instrument, isWatched }: WatchlistRowProps) {
  const [error, formAction, isPending] = useActionState(changeWatchlist, null);
  const { symbol, name, sector } = instrument;
  const label = isWatched ? "Remove" : "Add";

  return (
    <li className="flex items-center justify-between gap-4 p-4">
      <div className="min-w-0">
        <p className="font-semibold break-words">{symbol}</p>
        <p className="text-sm text-muted">
          {name}, {sector}
        </p>
        {error && (
          <p role="alert" className="mt-1 text-sm text-critical">
            {error}
          </p>
        )}
      </div>
      <form action={formAction}>
        <input type="hidden" name="symbol" value={symbol} />
        <input
          type="hidden"
          name="change"
          value={isWatched ? "remove" : "add"}
        />
        <button
          disabled={isPending}
          aria-label={`${label} ${symbol}`}
          className={`h-10 w-24 rounded border font-medium disabled:opacity-60 ${
            isWatched ? "border-line" : "border-ink bg-ink text-page"
          }`}
        >
          {isPending ? "Saving…" : label}
        </button>
      </form>
    </li>
  );
}
