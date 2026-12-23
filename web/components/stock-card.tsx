import { formatPrice, formatRatio } from "@/lib/format";
import type { BriefCard, Facts } from "@/lib/types";
import { Change } from "./change";
import { FlagBadge } from "./flag-badge";
import { PriceChart } from "./price-chart";

const MISSING_FACTS_TITLES = {
  not_enough_history: "Not enough history",
  no_trade: "Did not trade on this date",
};

export function StockCard({ card }: { card: BriefCard }) {
  const { symbol, name, sector, status, facts, closes, flags, sentence } = card;

  return (
    <article className="flex h-full flex-col gap-3 panel bg-card p-5">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <h2 className="leading-snug font-bold break-words">{symbol}</h2>
          <p className="text-sm text-muted">{name}</p>
          <p className="text-sm text-muted">{sector}</p>
        </div>
        {facts && (
          <div className="shrink-0 text-right tabular-nums">
            <p className="text-xl leading-snug font-semibold tracking-tight">
              {formatPrice(facts.close)}
            </p>
            <Change percent={facts.dayChangePercent} />
          </div>
        )}
      </div>

      {status !== "ready" && (
        <p className="font-semibold">{MISSING_FACTS_TITLES[status]}</p>
      )}

      {flags.length > 0 && (
        <ul className="flex flex-wrap gap-1.5" aria-label="Flags">
          {flags.map((flag) => (
            <FlagBadge key={flag.label} flag={flag} />
          ))}
        </ul>
      )}

      <p className="text-[0.9375rem] leading-relaxed text-pretty">{sentence}</p>

      {facts && (
        <div className="mt-auto grid gap-4 pt-2">
          <PriceChart closes={closes} />
          <FactList facts={facts} />
        </div>
      )}
    </article>
  );
}

function FactList({ facts }: { facts: Facts }) {
  const items = [
    { label: "Volume ratio", value: formatRatio(facts.volumeRatio) },
    { label: "20-day high", value: formatPrice(facts.high20) },
    { label: "20-day low", value: formatPrice(facts.low20) },
  ];

  return (
    <dl className="grid grid-cols-3 gap-2 border-t border-line pt-3">
      {items.map(({ label, value }) => (
        <div key={label}>
          <dt className="text-xs text-muted sm:text-sm">{label}</dt>
          <dd className="text-sm font-semibold tabular-nums sm:text-base">
            {value}
          </dd>
        </div>
      ))}
    </dl>
  );
}
