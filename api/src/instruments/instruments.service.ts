import { Injectable } from '@nestjs/common';
import { Database } from '../database/database.js';
import { Instrument } from './instrument.js';

@Injectable()
export class InstrumentsService {
  constructor(private readonly database: Database) {}

  findAll(): Promise<Instrument[]> {
    return this.database.query<Instrument>(
      'SELECT symbol, name, sector FROM instruments ORDER BY symbol',
    );
  }

  async findOne(symbol: string): Promise<Instrument | undefined> {
    const [instrument] = await this.database.query<Instrument>(
      'SELECT symbol, name, sector FROM instruments WHERE symbol = $1',
      [symbol],
    );
    return instrument;
  }
}
