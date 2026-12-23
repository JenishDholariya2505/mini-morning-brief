import { Injectable, NotFoundException } from '@nestjs/common';
import { buildCards } from './brief-engine.js';
import { BriefRepository } from './brief.repository.js';
import { Brief } from './brief.types.js';

@Injectable()
export class BriefService {
  constructor(private readonly repository: BriefRepository) {}

  async getBrief(requestedDate?: string): Promise<Brief> {
    const range = await this.repository.findDateRange();
    if (!range) throw new NotFoundException('No price data has been imported');

    const date = requestedDate ?? range.latestDate;
    if (!(await this.repository.hasPrices(date))) {
      throw new NotFoundException(
        `No price data for ${date}. Data covers ${range.firstDate} to ${range.latestDate}, trading days only.`,
      );
    }

    const stocks = await this.repository.findWatchlistHistory(date);
    return { date, ...range, cards: buildCards(stocks, date) };
  }
}
