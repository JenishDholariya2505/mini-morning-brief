"use client";

import { useActionState, useEffect, useRef, ViewTransition } from "react";
import { changeWatchlist } from "@/app/watchlist/actions";
import type { Instrument } from "@/lib/types";

/** The stock whose button was pressed last, until its button has the focus. */
let changedSymbol: string | null = null;

interface WatchlistRowProps {
  instrument: Instrument;
  isWatched: boolean;
}

export function WatchlistRow({ instrument, isWatched }: WatchlistRowProps) {
  const [error, formAction, isPending] = useActionState(changeWatchlist, null);
  const { symbol, name, sector } = instrument;
  const button = useRef<HTMLButtonElement>(null);

  // A saved change moves the row to the other list, where it is a new element.
  // Focus its new button, so keyboard users keep their place.
  useEffect(() => {
    if (isPending || changedSymbol !== symbol) return;
    changedSymbol = null;
    button.current?.focus({ preventScroll: true });
  }, [isPending, symbol]);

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
        <form
          action={formAction}
          onSubmit={() => {
            changedSymbol = symbol;
          }}
        >
          <input type="hidden" name="symbol" value={symbol} />
          <input
            type="hidden"
            name="change"
            value={isWatched ? "remove" : "add"}
          />
          <button
            ref={button}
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
