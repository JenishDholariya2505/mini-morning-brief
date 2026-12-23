import { Module } from '@nestjs/common';
import { BriefModule } from './brief/brief.module.js';
import { DatabaseModule } from './database/database.module.js';
import { InstrumentsModule } from './instruments/instruments.module.js';
import { WatchlistModule } from './watchlist/watchlist.module.js';

@Module({
  imports: [DatabaseModule, InstrumentsModule, WatchlistModule, BriefModule],
})
export class AppModule {}
