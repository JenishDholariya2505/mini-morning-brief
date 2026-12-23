import type { ReactNode } from "react";
import { changeDirection } from "@/lib/direction";
import { formatRatio } from "@/lib/format";
import type { ReadyCard } from "@/lib/types";
import { Change } from "./change";

/** The watchlist in four figures, all taken from the facts on the cards. */
export function SummaryStrip({ cards }: { cards: ReadyCard[] }) {
  const countOf = (direction: "up" | "down") =>
    cards.filter(
      ({ facts }) => changeDirection(facts.dayChangePercent) === direction,
    ).length;
  const largestMove = highestBy(cards, ({ facts }) =>
    Math.abs(facts.dayChangePercent),
  );
  const highestVolume = highestBy(cards, ({ facts }) => facts.volumeRatio);

  return (
    // The 1px gaps show the background colour, which draws the dividers.
    <dl className="over-header mb-6 grid grid-cols-2 gap-px overflow-hidden panel bg-line lg:grid-cols-4">
      <Figure label="Stocks up" note={`of ${cards.length}`}>
        {countOf("up")}
      </Figure>
      <Figure label="Stocks down" note={`of ${cards.length}`}>
        {countOf("down")}
      </Figure>
      <Figure label="Largest move" note={largestMove.symbol}>
        <Change percent={largestMove.facts.dayChangePercent} />
      </Figure>
      <Figure label="Highest volume ratio" note={highestVolume.symbol}>
        {formatRatio(highestVolume.facts.volumeRatio)}
      </Figure>
    </dl>
  );
}

interface FigureProps {
  label: string;
  note: string;
  children: ReactNode;
}

function Figure({ label, note, children }: FigureProps) {
  return (
    <div className="bg-card px-4 py-3.5 sm:px-5">
      <dt className="text-sm text-muted">{label}</dt>
      <dd className="mt-0.5 flex flex-wrap items-baseline gap-x-2">
        <span className="text-2xl font-semibold tracking-tight tabular-nums">
          {children}
        </span>
        <span className="text-sm text-muted">{note}</span>
      </dd>
    </div>
  );
}

function highestBy<T>(items: T[], value: (item: T) => number): T {
  return items.reduce((best, item) =>
    value(item) > value(best) ? item : best,
  );
}
