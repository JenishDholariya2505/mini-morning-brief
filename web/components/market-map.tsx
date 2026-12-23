import type { CSSProperties } from "react";
import { formatChange, formatRatio } from "@/lib/format";
import type { Facts, ReadyCard } from "@/lib/types";

// The limits of the flag rules in the API, drawn here as guide lines.
export const NOTABLE_MOVE = 2;
export const VOLUME_SPIKE = 2;
const LARGE_MOVE = 5;

const MOVE_TICKS = [-LARGE_MOVE, -NOTABLE_MOVE, 0, NOTABLE_MOVE, LARGE_MOVE];
const VOLUME_TICKS = [1, VOLUME_SPIKE];
// Phones show the symbol only. The table below the map has the numbers.
const LABEL_WIDTH = "var(--label-width)";

interface MarketMapProps {
  cards: ReadyCard[];
  selected: string | null;
  onSelect: (symbol: string | null) => void;
}

/** Day change from left to right, volume ratio from bottom to top. */
export function MarketMap({ cards, selected, onSelect }: MarketMapProps) {
  // The scales always include the limits, and leave room for the labels.
  const moves = cards.map(({ facts }) => Math.abs(facts.dayChangePercent));
  const moveEnd = Math.max(LARGE_MOVE, ...moves) * 1.12;
  const volumes = cards.map(({ facts }) => facts.volumeRatio);
  const volumeEnd = Math.max(VOLUME_SPIKE, ...volumes) * 1.25;

  // Positions in percent of the map. Zero change is in the middle.
  const x = (percent: number) => 50 + (percent / moveEnd) * 50;
  const y = (ratio: number) => 100 - (ratio / volumeEnd) * 100;
  const start = { x: x(0), y: y(1) };

  return (
    <div
      className="pb-11 pl-8 text-xs text-muted tabular-nums [--label-width:7rem] sm:[--label-width:7.75rem]"
      aria-hidden
    >
      <p className="mb-2 -ml-8 font-medium">Volume ratio</p>
      <div
        className="relative h-72 border-b border-l border-line sm:h-96"
        style={
          {
            "--start-x": `${start.x}%`,
            "--start-y": `${start.y}%`,
          } as CSSProperties
        }
      >
        <div
          className="map-zone absolute rounded-lg bg-accent/10"
          style={{
            left: `${x(-NOTABLE_MOVE)}%`,
            right: `${100 - x(NOTABLE_MOVE)}%`,
            top: `${y(VOLUME_SPIKE)}%`,
            bottom: 0,
          }}
        >
          <span className="absolute inset-x-0 bottom-2 text-center font-medium text-accent">
            Quiet zone
          </span>
        </div>

        {MOVE_TICKS.map((percent) => (
          <div
            key={percent}
            className="absolute inset-y-0 border-l border-dashed border-line"
            style={{ left: `${x(percent)}%` }}
          >
            <span className="absolute top-full mt-2 -translate-x-1/2">
              {`${percent > 0 ? "+" : ""}${percent}%`.replace("-", "−")}
            </span>
          </div>
        ))}
        {VOLUME_TICKS.map((ratio) => (
          <div
            key={ratio}
            className="absolute inset-x-0 border-t border-dashed border-line"
            style={{ top: `${y(ratio)}%` }}
          >
            <span className="absolute right-full mr-2 -translate-y-1/2">
              {ratio}×
            </span>
          </div>
        ))}
        <span className="absolute inset-x-0 top-full mt-7 text-center font-medium">
          Day change
        </span>

        {cards.map(({ symbol, facts }, index) => (
          <Stock
            key={symbol}
            symbol={symbol}
            percent={facts.dayChangePercent}
            ratio={facts.volumeRatio}
            x={x(facts.dayChangePercent)}
            y={y(facts.volumeRatio)}
            start={start}
            index={index}
            isLabelBelow={hasMoreRoomBelow(facts, cards)}
            isSelected={selected === symbol}
            isDimmed={selected !== null && selected !== symbol}
            onSelect={onSelect}
          />
        ))}
      </div>
    </div>
  );
}

/** Compares the nearby stocks above and below, so a label covers fewer dots. */
function hasMoreRoomBelow(facts: Facts, cards: ReadyCard[]): boolean {
  const distances = cards
    .filter(
      (card) =>
        Math.abs(card.facts.dayChangePercent - facts.dayChangePercent) < 2.5,
    )
    .map((card) => card.facts.volumeRatio - facts.volumeRatio);
  const above = distances.filter((d) => d > 0 && d < 0.4).length;
  const below = distances.filter((d) => d < 0 && d > -0.4).length;
  return below < above;
}

interface StockProps {
  symbol: string;
  percent: number;
  ratio: number;
  x: number;
  y: number;
  start: { x: number; y: number };
  index: number;
  isLabelBelow: boolean;
  isSelected: boolean;
  isDimmed: boolean;
  onSelect: (symbol: string | null) => void;
}

/** A trail from the normal day, a dot, and a label when it left the zone. */
function Stock(props: StockProps) {
  const { symbol, percent, ratio, x, y, start, index } = props;
  const { isLabelBelow, isSelected, isDimmed, onSelect } = props;
  const isOutside = Math.abs(percent) >= NOTABLE_MOVE || ratio >= VOLUME_SPIKE;
  const color = percent < 0 ? "text-down" : "text-up";
  const labelOffset = isLabelBelow ? "0.75rem" : "calc(-100% - 0.75rem)";

  return (
    <div
      className={`transition-opacity ${color} ${isDimmed ? "opacity-20" : ""}`}
      style={{ "--i": index } as CSSProperties}
    >
      <svg
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 size-full"
      >
        <line
          x1={start.x}
          y1={start.y}
          x2={x}
          y2={y}
          vectorEffect="non-scaling-stroke"
          className="map-trail stroke-current stroke-2 opacity-40"
        />
      </svg>
      <div
        className={`map-dot absolute grid size-7 -translate-1/2 place-items-center ${
          isSelected ? "z-10" : ""
        }`}
        style={{ left: `${x}%`, top: `${y}%` }}
        onPointerEnter={() => onSelect(symbol)}
        onPointerLeave={() => onSelect(null)}
      >
        {isOutside && (
          <span className="map-pulse absolute size-4 rounded-full bg-current" />
        )}
        <span
          className={`rounded-full bg-current ring-2 ring-card transition-transform ${
            isOutside ? "size-4" : "size-2.5"
          } ${isSelected ? "scale-140" : ""}`}
        />
      </div>
      {(isOutside || isSelected) && (
        <div
          className={`pointer-events-none absolute z-10 flex sm:justify-start ${
            percent < 0 ? "justify-start" : "justify-end"
          } ${isOutside ? "map-label" : ""}`}
          style={{
            top: `${y}%`,
            transform: `translateY(${labelOffset})`,
            // Away from the quiet zone, but never past the edge of the map.
            ...(percent < 0
              ? { right: `min(${100 - x}%, 100% - ${LABEL_WIDTH})` }
              : { left: `min(${x}%, 100% - ${LABEL_WIDTH})` }),
            width: LABEL_WIDTH,
          }}
        >
          <div className="rounded-md bg-card/90 px-1 leading-tight whitespace-nowrap sm:px-1.5 sm:py-0.5">
            <span className="block font-semibold text-ink">{symbol}</span>
            <span className="font-medium max-sm:hidden">
              {formatChange(percent)}, {formatRatio(ratio)}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
