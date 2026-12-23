import { Controller, Get } from '@nestjs/common';
import { Instrument } from './instrument.js';
import { InstrumentsService } from './instruments.service.js';

@Controller('instruments')
export class InstrumentsController {
  constructor(private readonly instruments: InstrumentsService) {}

  @Get()
  findAll(): Promise<Instrument[]> {
    return this.instruments.findAll();
  }
}
