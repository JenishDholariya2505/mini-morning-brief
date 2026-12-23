import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Database } from '../database/database.js';
import { Instrument } from '../instruments/instrument.js';
import { InstrumentsService } from '../instruments/instruments.service.js';

@Injectable()
export class WatchlistService {
  constructor(
    private readonly database: Database,
    private readonly instruments: InstrumentsService,
  ) {}

  findAll(): Promise<Instrument[]> {
    return this.database.query<Instrument>(
      `SELECT i.symbol, i.name, i.sector
       FROM watchlist w
       JOIN instruments i ON i.symbol = w.symbol
       ORDER BY i.symbol`,
    );
  }

  async add(symbol: string): Promise<Instrument> {
    const instrument = await this.instruments.findOne(symbol);
    if (!instrument) throw new NotFoundException(`Unknown symbol: ${symbol}`);

    const added = await this.database.query(
      `INSERT INTO watchlist (symbol) VALUES ($1)
       ON CONFLICT (symbol) DO NOTHING
       RETURNING symbol`,
      [symbol],
    );
    if (added.length === 0) {
      throw new ConflictException(`${symbol} is already on the watchlist`);
    }
    return instrument;
  }

  async remove(symbol: string): Promise<void> {
    const removed = await this.database.query(
      'DELETE FROM watchlist WHERE symbol = $1 RETURNING symbol',
      [symbol],
    );
    if (removed.length === 0) {
      throw new NotFoundException(`${symbol} is not on the watchlist`);
    }
  }
}
