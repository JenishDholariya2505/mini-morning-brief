import { WatchlistRow } from "@/components/watchlist-row";
import { getInstruments, getWatchlist } from "@/lib/api";

export const dynamic = "force-dynamic";

export default async function WatchlistPage() {
  const [instruments, watchlist] = await Promise.all([
    getInstruments(),
    getWatchlist(),
  ]);
  const watched = new Set(watchlist.map(({ symbol }) => symbol));

  return (
    <>
      <h1 className="text-2xl font-semibold">Watchlist</h1>
      <p className="mt-1 mb-6 text-muted">
        {watched.size} of {instruments.length} stocks appear in your brief.
      </p>
      <ul className="divide-y divide-line rounded-lg border border-line bg-card">
        {instruments.map((instrument) => (
          <WatchlistRow
            key={instrument.symbol}
            instrument={instrument}
            isWatched={watched.has(instrument.symbol)}
          />
        ))}
      </ul>
    </>
  );
}
