"use client";

import {
  useDeferredValue,
  useState,
  ViewTransition,
  type CSSProperties,
} from "react";
import {
  CARD_LEVELS,
  highestLevel,
  LEVEL_NAMES,
  type CardLevel,
} from "@/lib/flags";
import type { BriefCard } from "@/lib/types";
import { StockCard } from "./stock-card";

type Filter = CardLevel | "all";

const FILTERS: { value: Filter; label: string }[] = [
  { value: "all", label: "All" },
  ...CARD_LEVELS.map((level) => ({ value: level, label: LEVEL_NAMES[level] })),
];

export function BriefBoard({ cards }: { cards: BriefCard[] }) {
  const [filter, setFilter] = useState<Filter>("all");
  // The entrance animation is for the first view only, not for every filter.
  const [isFirstView, setIsFirstView] = useState(true);

  // The button reacts at once. The cards follow in a deferred update, which is
  // the kind of update that <ViewTransition> animates.
  const shownFilter = useDeferredValue(filter);

  return (
    <>
      <div
        role="group"
        aria-label="Filter by highest flag level"
        className="mb-4 flex flex-wrap gap-2"
      >
        {FILTERS.map(({ value, label }) => (
          <FilterButton
            key={value}
            label={label}
            count={filterCards(cards, value).length}
            isActive={filter === value}
            onClick={() => {
              setIsFirstView(false);
              setFilter(value);
            }}
          />
        ))}
      </div>
      <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {filterCards(cards, shownFilter).map((card, index) => (
          <ViewTransition key={card.symbol}>
            <li
              className={isFirstView ? "reveal" : undefined}
              style={{ "--i": index } as CSSProperties}
            >
              <StockCard card={card} />
            </li>
          </ViewTransition>
        ))}
      </ul>
    </>
  );
}

function filterCards(cards: BriefCard[], filter: Filter): BriefCard[] {
  return filter === "all"
    ? cards
    : cards.filter((card) => highestLevel(card) === filter);
}

interface FilterButtonProps {
  label: string;
  count: number;
  isActive: boolean;
  onClick: () => void;
}

function FilterButton({ label, count, isActive, onClick }: FilterButtonProps) {
  return (
    <button
      type="button"
      aria-pressed={isActive}
      disabled={count === 0}
      onClick={onClick}
      className="h-10 rounded-lg border border-line bg-card px-3.5 font-medium hover:border-muted disabled:pointer-events-none disabled:opacity-50 aria-pressed:border-accent aria-pressed:bg-accent aria-pressed:text-on-accent"
    >
      {label} <span className="tabular-nums">({count})</span>
    </button>
  );
}
