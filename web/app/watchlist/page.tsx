import { PageHeader } from "@/components/page-header";
import { WatchlistRow } from "@/components/watchlist-row";
import { getInstruments, getWatchlist } from "@/lib/api";
import type { Instrument } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function WatchlistPage() {
  const [instruments, watchlist] = await Promise.all([
    getInstruments(),
    getWatchlist(),
  ]);
  const watchedSymbols = new Set(watchlist.map(({ symbol }) => symbol));
  const others = instruments.filter(
    ({ symbol }) => !watchedSymbols.has(symbol),
  );

  return (
    <>
      <PageHeader
        title="Watchlist"
        summary={`${watchlist.length} of ${instruments.length} stocks appear in your brief.`}
      />
      <main className="container-page pt-6 pb-12">
        <div className="over-header grid items-start gap-6 md:grid-cols-2">
          <StockList
            title="In your brief"
            emptyText="No stocks yet. Add one from the other list."
            instruments={watchlist}
            isWatched
          />
          <StockList
            title="More stocks"
            emptyText="You follow every available stock."
            instruments={others}
            isWatched={false}
          />
        </div>
      </main>
    </>
  );
}

interface StockListProps {
  title: string;
  emptyText: string;
  instruments: Instrument[];
  isWatched: boolean;
}

function StockList({
  title,
  emptyText,
  instruments,
  isWatched,
}: StockListProps) {
  return (
    <section className="panel bg-card">
      <h2 className="px-5 py-4 text-lg font-semibold tracking-tight">
        {title}
      </h2>
      {instruments.length === 0 ? (
        <p className="border-t border-line p-5 text-muted">{emptyText}</p>
      ) : (
        <ul className="divide-y divide-line border-t border-line">
          {instruments.map((instrument) => (
            <WatchlistRow
              key={instrument.symbol}
              instrument={instrument}
              isWatched={isWatched}
            />
          ))}
        </ul>
      )}
    </section>
  );
}
