import { buildCard, buildCards } from './brief-engine.js';
import { BriefCard, DailyBar, StockHistory } from './brief.types.js';

const DATE = '2026-01-21';

/** Days 1 to 20 of January, all at ₹100.00 and 1,000 shares. */
function flatHistory(): DailyBar[] {
  return Array.from({ length: 20 }, (_, index) => ({
    date: `2026-01-${String(index + 1).padStart(2, '0')}`,
    closePaise: 100_00,
    volume: 1_000,
  }));
}

/** A close between the 20-day high and low, so only the tested rule can match. */
function wideHistory(): DailyBar[] {
  const bars = flatHistory();
  bars[0].closePaise = 200_00;
  bars[1].closePaise = 50_00;
  return bars;
}

function stock(symbol: string, bars: DailyBar[]): StockHistory {
  return { symbol, name: `${symbol} Ltd`, sector: 'Test', bars };
}

function cardFor(
  previous: DailyBar[],
  closePaise: number,
  volume = 1_000,
): BriefCard {
  const today = { date: DATE, closePaise, volume };
  return buildCard(stock('TEST', [...previous, today]), DATE);
}

const labels = (card: BriefCard) => card.flags.map((flag) => flag.label);

describe('facts', () => {
  it('calculates every fact from the previous 20 days', () => {
    const previous = flatHistory();
    previous[3].closePaise = 120_00;
    previous[7].closePaise = 80_00;
    previous[19].closePaise = 110_00;

    const { facts } = cardFor(previous, 115_50, 1_500);

    expect(facts?.close).toBe(115.5);
    expect(facts?.dayChangePercent).toBeCloseTo(5, 10);
    expect(facts?.volumeRatio).toBe(1.5);
    expect(facts?.high20).toBe(120);
    expect(facts?.low20).toBe(80);
  });

  it('ignores days older than the previous 20', () => {
    const older = { date: '2025-12-31', closePaise: 999_00, volume: 900_000 };
    const { facts } = cardFor([older, ...flatHistory()], 100_00);
    expect(facts?.high20).toBe(100);
    expect(facts?.volumeRatio).toBe(1);
  });

  it('returns the 21 closes that the facts are based on', () => {
    const older = { date: '2025-12-31', closePaise: 999_00, volume: 1_000 };
    const { closes } = cardFor([older, ...flatHistory()], 105_50);
    expect(closes).toHaveLength(21);
    expect(closes[0]).toEqual({ date: '2026-01-01', close: 100 });
    expect(closes[20]).toEqual({ date: DATE, close: 105.5 });
  });

  it('ignores days after the brief date', () => {
    const today = { date: DATE, closePaise: 100_00, volume: 1_000 };
    const later = { date: '2026-01-22', closePaise: 500_00, volume: 9_000 };
    const card = buildCard(
      stock('TEST', [...flatHistory(), today, later]),
      DATE,
    );
    expect(card.facts?.close).toBe(100);
  });
});

describe('flags', () => {
  it.each([
    ['up exactly 5%', 105_00, ['Large move']],
    ['down exactly 5%', 95_00, ['Large move']],
    ['up just below 5%', 104_99, ['Notable move']],
    ['up exactly 2%', 102_00, ['Notable move']],
    ['down exactly 2%', 98_00, ['Notable move']],
    ['down just below 2%', 98_01, []],
  ])('move: %s', (_, closePaise, expected) => {
    expect(labels(cardFor(wideHistory(), closePaise))).toEqual(expected);
  });

  it('uses the real change, not the rounded one', () => {
    const previous = wideHistory();
    previous[19].closePaise = 10_000_00;
    const card = cardFor(previous, 10_499_60);
    expect(card.facts?.dayChangePercent.toFixed(2)).toBe('5.00');
    expect(labels(card)).not.toContain('Large move');
  });

  it.each([
    ['exactly 2.0', 2_000, ['Volume spike']],
    ['just below 2.0', 1_999, []],
  ])('volume ratio: %s', (_, volume, expected) => {
    expect(labels(cardFor(wideHistory(), 100_00, volume))).toEqual(expected);
  });

  it('flags a close above the 20-day high', () => {
    expect(labels(cardFor(flatHistory(), 100_01))).toEqual(['New 20-day high']);
  });

  it('flags a close below the 20-day low', () => {
    expect(labels(cardFor(flatHistory(), 99_99))).toEqual(['New 20-day low']);
  });

  it('does not flag a close equal to the high and low', () => {
    expect(cardFor(flatHistory(), 100_00).flags).toEqual([]);
  });

  it('gives a stock several flags with their levels', () => {
    expect(cardFor(flatHistory(), 106_00, 3_000).flags).toEqual([
      { label: 'Large move', level: 'critical' },
      { label: 'Volume spike', level: 'caution' },
      { label: 'New 20-day high', level: 'info' },
    ]);
  });
});

describe('stocks without a full brief', () => {
  it('needs 21 trading days', () => {
    const card = cardFor(flatHistory().slice(1), 150_00, 9_000);
    expect(card).toMatchObject({
      status: 'not_enough_history',
      facts: null,
      flags: [],
    });
  });

  it('is ready with exactly 21 trading days', () => {
    expect(cardFor(flatHistory(), 100_00).status).toBe('ready');
  });

  it('does not reuse an older day when the stock did not trade', () => {
    const older = { date: '2025-12-31', closePaise: 100_00, volume: 1_000 };
    const card = buildCard(stock('TEST', [older, ...flatHistory()]), DATE);
    expect(card).toMatchObject({ status: 'no_trade', facts: null, flags: [] });
  });
});

describe('order', () => {
  const withToday = (symbol: string, closePaise: number, volume = 1_000) =>
    stock(symbol, [...wideHistory(), { date: DATE, closePaise, volume }]);

  it('sorts by flag level, then by the size of the move', () => {
    const cards = buildCards(
      [
        stock('SHORT', []),
        withToday('QUIET', 100_00),
        withToday('NONE_DOWN', 99_00),
        withToday('CAUTION_UP', 103_00),
        withToday('CAUTION_DOWN', 96_00),
        withToday('CAUTION_VOLUME', 100_50, 5_000),
        withToday('CRITICAL_UP', 106_00),
        withToday('CRITICAL_DOWN', 92_00),
        stock('INFO', [
          ...flatHistory(),
          { date: DATE, closePaise: 100_10, volume: 1_000 },
        ]),
      ],
      DATE,
    );

    expect(cards.map((card) => card.symbol)).toEqual([
      'CRITICAL_DOWN',
      'CRITICAL_UP',
      'CAUTION_DOWN',
      'CAUTION_UP',
      'CAUTION_VOLUME',
      'INFO',
      'NONE_DOWN',
      'QUIET',
      'SHORT',
    ]);
  });
});

describe('sentence', () => {
  it.each([
    ['up', 1412_71, 'TEST closed at ₹1,412.71, up 3.20%, on 2.6 times'],
    ['down', 1300_00, 'TEST closed at ₹1,300.00, down 5.03%, on 2.6 times'],
    ['unchanged', 1368_91, 'TEST closed at ₹1,368.91, unchanged, on 2.6 times'],
    ['tiny', 1368_92, 'TEST closed at ₹1,368.92, up less than 0.01%, on 2.6'],
  ])('describes a stock that is %s', (_, closePaise, expected) => {
    const previous = flatHistory();
    previous[19].closePaise = 1368_91;
    expect(cardFor(previous, closePaise, 2_640).sentence).toContain(expected);
  });
});
