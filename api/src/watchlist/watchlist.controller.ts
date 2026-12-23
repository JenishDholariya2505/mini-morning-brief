import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  Post,
} from '@nestjs/common';
import { SymbolPipe } from '../common/symbol.pipe.js';
import { Instrument } from '../instruments/instrument.js';
import { WatchlistService } from './watchlist.service.js';

@Controller('watchlist')
export class WatchlistController {
  constructor(private readonly watchlist: WatchlistService) {}

  @Get()
  findAll(): Promise<Instrument[]> {
    return this.watchlist.findAll();
  }

  @Post()
  add(@Body('symbol', SymbolPipe) symbol: string): Promise<Instrument> {
    return this.watchlist.add(symbol);
  }

  @Delete(':symbol')
  @HttpCode(204)
  remove(@Param('symbol', SymbolPipe) symbol: string): Promise<void> {
    return this.watchlist.remove(symbol);
  }
}
