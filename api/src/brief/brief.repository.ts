import { Injectable } from '@nestjs/common';
import { Database } from '../database/database.js';
import { StockHistory } from './brief.types.js';

export interface DateRange {
  firstDate: string;
  latestDate: string;
}

@Injectable()
export class BriefRepository {
  constructor(private readonly database: Database) {}

  async findDateRange(): Promise<DateRange | undefined> {
    const [range] = await this.database.query<DateRange>(
      `SELECT min(trade_date)::text AS "firstDate",
              max(trade_date)::text AS "latestDate"
       FROM daily_prices
       HAVING count(*) > 0`,
    );
    return range;
  }

  async hasPrices(date: string): Promise<boolean> {
    const rows = await this.database.query(
      'SELECT 1 FROM daily_prices WHERE trade_date = $1 LIMIT 1',
      [date],
    );
    return rows.length > 0;
  }

  /** Each watchlist stock with its latest 21 trading days up to the date. */
  findWatchlistHistory(date: string): Promise<StockHistory[]> {
    return this.database.query<StockHistory>(
      `SELECT i.symbol, i.name, i.sector, COALESCE(history.bars, '[]') AS bars
       FROM watchlist w
       JOIN instruments i ON i.symbol = w.symbol
       CROSS JOIN LATERAL (
         SELECT json_agg(
                  json_build_object(
                    'date', recent.trade_date,
                    'closePaise', (recent.close * 100)::bigint,
                    'volume', recent.volume
                  ) ORDER BY recent.trade_date
                ) AS bars
         FROM (
           SELECT trade_date, close, volume
           FROM daily_prices
           WHERE symbol = w.symbol AND trade_date <= $1
           ORDER BY trade_date DESC
           LIMIT 21
         ) recent
       ) history`,
      [date],
    );
  }
}
