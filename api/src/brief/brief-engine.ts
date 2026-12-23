import {
  BriefCard,
  DailyBar,
  Facts,
  Flag,
  FlagLevel,
  StockHistory,
} from './brief.types.js';
import {
  factsSentence,
  noTradeSentence,
  notEnoughHistorySentence,
} from './brief-sentence.js';

const LOOKBACK_DAYS = 20;
const REQUIRED_DAYS = LOOKBACK_DAYS + 1;

const LARGE_MOVE_PERCENT = 5;
const NOTABLE_MOVE_PERCENT = 2;
const VOLUME_SPIKE_RATIO = 2;

const LEVEL_RANK: Record<FlagLevel, number> = {
  critical: 3,
  caution: 2,
  info: 1,
};

/** The brief date and the 20 trading days before it. */
interface Window {
  today: DailyBar;
  previous: DailyBar[];
}

export function buildCards(stocks: StockHistory[], date: string): BriefCard[] {
  return stocks.map((stock) => buildCard(stock, date)).sort(compareCards);
}

export function buildCard(stock: StockHistory, date: string): BriefCard {
  const { symbol, name, sector } = stock;
  const bars = stock.bars.filter((bar) => bar.date <= date);
  const emptyCard = {
    symbol,
    name,
    sector,
    facts: null,
    closes: [],
    flags: [],
  };

  if (bars.length < REQUIRED_DAYS) {
    return {
      ...emptyCard,
      status: 'not_enough_history',
      sentence: notEnoughHistorySentence(symbol, bars.length, REQUIRED_DAYS),
    };
  }

  const today = bars[bars.length - 1];
  if (today.date !== date) {
    return {
      ...emptyCard,
      status: 'no_trade',
      sentence: noTradeSentence(symbol, today.date),
    };
  }

  const window = { today, previous: bars.slice(-REQUIRED_DAYS, -1) };
  const facts = calculateFacts(window);
  return {
    symbol,
    name,
    sector,
    status: 'ready',
    facts,
    closes: [...window.previous, today].map(({ date, closePaise }) => ({
      date,
      close: closePaise / 100,
    })),
    flags: findFlags(window),
    sentence: factsSentence(symbol, facts),
  };
}

function calculateFacts({ today, previous }: Window): Facts {
  const previousClose = previous[previous.length - 1].closePaise;
  const closes = previous.map((bar) => bar.closePaise);

  return {
    close: today.closePaise / 100,
    dayChangePercent:
      ((today.closePaise - previousClose) / previousClose) * 100,
    volumeRatio: today.volume / (totalVolume(previous) / LOOKBACK_DAYS),
    high20: Math.max(...closes) / 100,
    low20: Math.min(...closes) / 100,
  };
}

/**
 * The limits are compared by multiplying whole numbers instead of dividing.
 * A move of exactly 5% then always counts as 5%, with no rounding error.
 */
function findFlags({ today, previous }: Window): Flag[] {
  const flags: Flag[] = [];
  const previousClose = previous[previous.length - 1].closePaise;
  const closes = previous.map((bar) => bar.closePaise);
  const move = Math.abs(today.closePaise - previousClose);
  const movedAtLeast = (percent: number) =>
    move * 100 >= percent * previousClose;

  if (movedAtLeast(LARGE_MOVE_PERCENT)) {
    flags.push({ label: 'Large move', level: 'critical' });
  } else if (movedAtLeast(NOTABLE_MOVE_PERCENT)) {
    flags.push({ label: 'Notable move', level: 'caution' });
  }
  if (
    today.volume * LOOKBACK_DAYS >=
    VOLUME_SPIKE_RATIO * totalVolume(previous)
  ) {
    flags.push({ label: 'Volume spike', level: 'caution' });
  }
  if (today.closePaise > Math.max(...closes)) {
    flags.push({ label: 'New 20-day high', level: 'info' });
  }
  if (today.closePaise < Math.min(...closes)) {
    flags.push({ label: 'New 20-day low', level: 'info' });
  }
  return flags;
}

/** Highest flag level first, then the largest move up or down, then symbol. */
function compareCards(a: BriefCard, b: BriefCard): number {
  return (
    highestLevel(b) - highestLevel(a) ||
    moveSize(b) - moveSize(a) ||
    a.symbol.localeCompare(b.symbol)
  );
}

function highestLevel(card: BriefCard): number {
  return Math.max(0, ...card.flags.map((flag) => LEVEL_RANK[flag.level]));
}

/** Cards without facts sort below a stock that did not move at all. */
function moveSize(card: BriefCard): number {
  return card.facts ? Math.abs(card.facts.dayChangePercent) : -1;
}

function totalVolume(bars: DailyBar[]): number {
  return bars.reduce((total, bar) => total + bar.volume, 0);
}
