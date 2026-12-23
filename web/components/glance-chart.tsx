"use client";

import { useState } from "react";
import { formatRatio } from "@/lib/format";
import type { ReadyCard } from "@/lib/types";
import { Change } from "./change";
import { MarketMap, NOTABLE_MOVE, VOLUME_SPIKE } from "./market-map";

interface GlanceChartProps {
  cards: ReadyCard[];
  missingCount: number;
}

/** The whole watchlist as a map, with a table of the same numbers beside it. */
export function GlanceChart({ cards, missingCount }: GlanceChartProps) {
  const [selected, setSelected] = useState<string | null>(null);
  // A new key mounts the map again, which plays its animation from the start.
  const [playCount, setPlayCount] = useState(0);

  const rows = cards.toSorted(
    (a, b) => b.facts.dayChangePercent - a.facts.dayChangePercent,
  );

  return (
    <section className="panel mb-6 bg-card p-4 sm:p-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold tracking-tight">
            The day at a glance
          </h2>
          <p className="mt-1 text-sm text-muted">
            Every stock starts at a normal day: no change and average volume.
            The further it travels, the more unusual its day was.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setPlayCount(playCount + 1)}
          className="h-10 shrink-0 rounded-lg border border-line px-3 text-sm font-medium hover:border-muted"
        >
          Replay
        </button>
      </div>

      <div className="mt-5 grid gap-x-8 gap-y-6 lg:grid-cols-[1fr_20rem]">
        <MarketMap
          key={playCount}
          cards={cards}
          selected={selected}
          onSelect={setSelected}
        />
        <div>
          <table className="w-full text-sm tabular-nums">
            <thead>
              <tr className="border-b border-line text-right text-muted">
                <th className="pb-2 text-left font-medium">Stock</th>
                <th className="pb-2 font-medium">Day change</th>
                <th className="pb-2 font-medium">Volume ratio</th>
              </tr>
            </thead>
            <tbody>
              {rows.map(({ symbol, facts }) => (
                <tr
                  key={symbol}
                  onPointerEnter={() => setSelected(symbol)}
                  onPointerLeave={() => setSelected(null)}
                  className={`border-b border-line text-right transition-colors ${
                    selected === symbol ? "bg-page" : ""
                  }`}
                >
                  <th className="py-2.5 text-left font-semibold">{symbol}</th>
                  <td>
                    <Change percent={facts.dayChangePercent} />
                  </td>
                  <td
                    className={
                      facts.volumeRatio >= VOLUME_SPIKE ? "font-bold" : ""
                    }
                  >
                    {formatRatio(facts.volumeRatio)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mt-3 text-sm text-muted">
            Quiet zone: a move under {NOTABLE_MOVE}% and volume under{" "}
            {VOLUME_SPIKE}× the 20-day average.
            {missingCount > 0 &&
              ` Not shown: ${missingCount} without enough data for this date.`}
          </p>
        </div>
      </div>
    </section>
  );
}
