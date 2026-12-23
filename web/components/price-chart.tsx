"use client";

import { useState, type PointerEvent } from "react";
import { formatPrice, formatShortDate } from "@/lib/format";
import type { DailyClose } from "@/lib/types";

/** Closing prices of the previous 20 trading days and the brief date. */
export function PriceChart({ closes }: { closes: DailyClose[] }) {
  const [selected, setSelected] = useState<number | null>(null);

  const prices = closes.map(({ close }) => close);
  const lowest = Math.min(...prices);
  const range = Math.max(...prices) - lowest;
  const lastIndex = closes.length - 1;

  // Positions are percentages, so the chart fits a card of any width.
  const x = (index: number) => (index / lastIndex) * 100;
  const y = (price: number) =>
    range === 0 ? 50 : 100 - ((price - lowest) / range) * 100;
  const line = prices.map((price, i) => `${x(i)},${y(price)}`).join(" ");

  function selectNearestDay(event: PointerEvent<HTMLDivElement>) {
    const box = event.currentTarget.getBoundingClientRect();
    const index = ((event.clientX - box.left) / box.width) * lastIndex;
    setSelected(Math.min(lastIndex, Math.max(0, Math.round(index))));
  }

  const shown = closes[selected ?? lastIndex];

  return (
    <div aria-hidden>
      <div
        className="relative mx-1 h-24 touch-pan-y border-b border-line"
        onPointerMove={selectNearestDay}
        onPointerDown={selectNearestDay}
        onPointerLeave={() => setSelected(null)}
      >
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="chart-line absolute inset-0 size-full overflow-visible text-accent"
        >
          <polygon
            points={`0,100 ${line} 100,100`}
            className="fill-current opacity-10"
          />
          <polyline
            points={line}
            vectorEffect="non-scaling-stroke"
            className="fill-none stroke-current stroke-2 [stroke-linejoin:round]"
          />
        </svg>
        {selected !== null && (
          <div
            className="absolute inset-y-0 w-px bg-muted"
            style={{ left: `${x(selected)}%` }}
          />
        )}
        <div
          className="absolute -translate-1/2"
          style={{
            left: `${x(selected ?? lastIndex)}%`,
            top: `${y(shown.close)}%`,
          }}
        >
          <div className="chart-point size-2.5 rounded-full bg-accent ring-2 ring-card" />
        </div>
      </div>
      <p className="mt-1.5 flex justify-between text-sm text-muted tabular-nums">
        <span>{formatShortDate(closes[0].date)}</span>
        {selected !== null && (
          <span className="font-semibold text-ink">
            {formatShortDate(shown.date)}: {formatPrice(shown.close)}
          </span>
        )}
        <span>{formatShortDate(closes[lastIndex].date)}</span>
      </p>
    </div>
  );
}
