import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Schedule } from './schedule.entity';
import { Employee } from '../employee/employee.entity';
import { Location } from '../location/location.entity';
import { Shift } from '../shift/shift.entity';
import { ScheduleService } from './schedule.service';
import { ScheduleController } from './schedule.controller';
import { ScheduleGeneratorService } from './schedule-generator.service';
import { ScheduleFallbackService } from './schedule-fallback.service';
import { AiModule } from '../ai/ai.module';

@Module({
  imports: [
    // Register all entities this module's services need to query
    TypeOrmModule.forFeature([Schedule, Employee, Location, Shift]),
    AiModule,
  ],
  controllers: [ScheduleController],
  providers: [ScheduleService, ScheduleGeneratorService, ScheduleFallbackService],
})
export class ScheduleModule {}
