import type { CSSProperties } from "react";
import type { ReadyCard } from "@/lib/types";

/** Header background: the last closes of every stock, one faint line each. */
export function HeaderLines({ cards }: { cards: ReadyCard[] }) {
  return (
    <svg
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      className="header-lines absolute top-5 right-0 h-[calc(100%-5.5rem)] w-full fill-none stroke-header-line sm:w-3/4"
      aria-hidden
    >
      {cards.map(({ symbol, closes }, index) => (
        <polyline
          key={symbol}
          points={linePoints(closes.map(({ close }) => close))}
          vectorEffect="non-scaling-stroke"
          strokeWidth={1.5}
          style={{ "--i": index } as CSSProperties}
        />
      ))}
    </svg>
  );
}

/** Each stock uses the full height, because only the shape matters here. */
function linePoints(prices: number[]): string {
  const lowest = Math.min(...prices);
  const range = Math.max(...prices) - lowest || 1;
  return prices
    .map((price, index) => {
      const x = (index / (prices.length - 1)) * 100;
      const y = 100 - ((price - lowest) / range) * 100;
      return `${x},${y}`;
    })
    .join(" ");
}
