import Link from "next/link";
import { BriefBoard } from "@/components/brief-board";
import { DateForm } from "@/components/date-form";
import { GlanceChart } from "@/components/glance-chart";
import { HeaderLines } from "@/components/header-lines";
import { PageHeader } from "@/components/page-header";
import { SummaryStrip } from "@/components/summary-strip";
import { ApiError, getBrief } from "@/lib/api";
import { formatDate } from "@/lib/format";
import type { Brief, BriefCard, ReadyCard } from "@/lib/types";

interface BriefPageProps {
  searchParams: Promise<{ date?: string | string[] }>;
}

export default async function BriefPage({ searchParams }: BriefPageProps) {
  const { date } = await searchParams;
  const requestedDate = typeof date === "string" ? date : undefined;
  const result = await loadBrief(requestedDate);

  if ("error" in result) {
    return (
      <>
        <PageHeader title="No brief for this date">
          <DateForm date={requestedDate} />
        </PageHeader>
        <main className="container-page pt-6 pb-12 text-lg">
          <p role="alert">{result.error}</p>
          <Link href="/" className="mt-3 inline-block text-accent underline">
            Show the latest brief
          </Link>
        </main>
      </>
    );
  }

  const { brief } = result;
  const readyCards = brief.cards.filter(isReady);
  return (
    <>
      <PageHeader
        title="Morning brief"
        summary={`Data as of ${formatDate(brief.date)}`}
        backdrop={<HeaderLines key={brief.date} cards={readyCards} />}
      >
        <DateForm
          date={brief.date}
          min={brief.firstDate}
          max={brief.latestDate}
        />
      </PageHeader>
      <main className="container-page pt-6 pb-12">
        {brief.cards.length === 0 ? (
          <EmptyWatchlist />
        ) : (
          <BriefContent
            key={brief.date}
            cards={brief.cards}
            readyCards={readyCards}
          />
        )}
      </main>
    </>
  );
}

interface BriefContentProps {
  cards: BriefCard[];
  readyCards: ReadyCard[];
}

function BriefContent({ cards, readyCards }: BriefContentProps) {
  if (readyCards.length === 0) return <BriefBoard cards={cards} />;

  return (
    <>
      <SummaryStrip cards={readyCards} />
      <GlanceChart
        cards={readyCards}
        missingCount={cards.length - readyCards.length}
      />
      <BriefBoard cards={cards} />
    </>
  );
}

function isReady(card: BriefCard): card is ReadyCard {
  return card.facts !== null;
}

function EmptyWatchlist() {
  return (
    <p className="text-lg">
      Your watchlist is empty.{" "}
      <Link href="/watchlist" className="text-accent underline">
        Add stocks
      </Link>{" "}
      to see their brief.
    </p>
  );
}

async function loadBrief(
  date?: string,
): Promise<{ brief: Brief } | { error: string }> {
  try {
    return { brief: await getBrief(date) };
  } catch (error) {
    if (error instanceof ApiError) return { error: error.message };
    throw error;
  }
}
