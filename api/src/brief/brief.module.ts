import { Module } from '@nestjs/common';
import { BriefController } from './brief.controller.js';
import { BriefRepository } from './brief.repository.js';
import { BriefService } from './brief.service.js';

@Module({
  controllers: [BriefController],
  providers: [BriefService, BriefRepository],
})
export class BriefModule {}
