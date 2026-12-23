import Link from "next/link";
import { DateForm } from "@/components/date-form";
import { StockCard } from "@/components/stock-card";
import { ApiError, getBrief } from "@/lib/api";
import { formatDate } from "@/lib/format";
import type { Brief } from "@/lib/types";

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
        <PageHeading title="Morning brief">
          <DateForm date={requestedDate} />
        </PageHeading>
        <p role="alert">{result.error}</p>
        <Link href="/" className="mt-3 inline-block text-info underline">
          Show the latest brief
        </Link>
      </>
    );
  }

  const { brief } = result;
  return (
    <>
      <PageHeading title={`Data as of ${formatDate(brief.date)}`}>
        <DateForm
          date={brief.date}
          min={brief.firstDate}
          max={brief.latestDate}
        />
      </PageHeading>
      {brief.cards.length === 0 ? (
        <p>
          Your watchlist is empty.{" "}
          <Link href="/watchlist" className="text-info underline">
            Add stocks
          </Link>{" "}
          to see their brief.
        </p>
      ) : (
        <ul className="grid gap-4 md:grid-cols-2">
          {brief.cards.map((card) => (
            <StockCard key={card.symbol} card={card} />
          ))}
        </ul>
      )}
    </>
  );
}

function PageHeading({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <h1 className="text-2xl font-semibold">{title}</h1>
      {children}
    </div>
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
