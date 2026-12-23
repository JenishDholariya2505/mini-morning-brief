import { Controller, Get, Query } from '@nestjs/common';
import { OptionalIsoDatePipe } from '../common/iso-date.pipe.js';
import { BriefService } from './brief.service.js';
import { Brief } from './brief.types.js';

@Controller('brief')
export class BriefController {
  constructor(private readonly brief: BriefService) {}

  @Get()
  getBrief(@Query('date', OptionalIsoDatePipe) date?: string): Promise<Brief> {
    return this.brief.getBrief(date);
  }
}
