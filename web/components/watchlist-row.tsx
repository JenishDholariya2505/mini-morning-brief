"use client";

import { useActionState, ViewTransition } from "react";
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
    // The name lets React move the row from one list to the other.
    <ViewTransition name={`stock-${symbol}`}>
      <li className="flex items-center justify-between gap-4 bg-card px-5 py-3.5 last:rounded-b-2xl">
        <div className="min-w-0">
          <p className="font-bold break-words">{symbol}</p>
          <p className="text-sm text-muted">
            {name}, {sector}
          </p>
          {error && (
            <p role="alert" className="mt-1 text-sm text-down">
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
            className={`h-10 w-24 rounded-lg border font-semibold disabled:opacity-60 ${
              isWatched
                ? "border-line hover:border-muted"
                : "border-accent bg-accent text-on-accent hover:opacity-90"
            }`}
          >
            {isPending ? "Saving…" : label}
          </button>
        </form>
      </li>
    </ViewTransition>
  );
}
