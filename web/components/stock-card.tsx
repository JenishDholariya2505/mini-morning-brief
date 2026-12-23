import { formatChange, formatPrice, formatRatio } from "@/lib/format";
import type { BriefCard, Facts } from "@/lib/types";
import { FlagBadge } from "./flag-badge";

export function StockCard({ card }: { card: BriefCard }) {
  return (
    <li className="flex flex-col gap-4 rounded-lg border border-line bg-card p-4 sm:p-5">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <h2 className="font-semibold break-words">{card.symbol}</h2>
          <p className="text-sm text-muted">
            {card.name}, {card.sector}
          </p>
        </div>
        {card.facts && (
          <div className="shrink-0 text-right tabular-nums">
            <p className="text-xl font-semibold">
              {formatPrice(card.facts.close)}
            </p>
            <p className="text-sm">{formatChange(card.facts.dayChangePercent)}</p>
          </div>
        )}
      </div>

      {card.status === "not_enough_history" && (
        <p className="font-medium">Not enough history</p>
      )}
      {card.status === "no_trade" && (
        <p className="font-medium">Did not trade on this date</p>
      )}

      {card.flags.length > 0 && (
        <ul className="flex flex-wrap gap-2" aria-label="Flags">
          {card.flags.map((flag) => (
            <FlagBadge key={flag.label} flag={flag} />
          ))}
        </ul>
      )}

      <p>{card.sentence}</p>

      {card.facts && <FactList facts={card.facts} />}
    </li>
  );
}

function FactList({ facts }: { facts: Facts }) {
  const items = [
    { label: "Volume ratio", value: formatRatio(facts.volumeRatio) },
    { label: "20-day high", value: formatPrice(facts.high20) },
    { label: "20-day low", value: formatPrice(facts.low20) },
  ];

  return (
    <dl className="mt-auto grid grid-cols-3 gap-3 border-t border-line pt-3">
      {items.map(({ label, value }) => (
        <div key={label}>
          <dt className="text-xs text-muted">{label}</dt>
          <dd className="text-sm font-medium tabular-nums">{value}</dd>
        </div>
      ))}
    </dl>
  );
}
