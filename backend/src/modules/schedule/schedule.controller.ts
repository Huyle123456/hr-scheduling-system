import { Controller, Post, Get, Body, Query, HttpCode, HttpStatus } from '@nestjs/common';
import { ScheduleService } from './schedule.service';
import { GenerateScheduleDto } from './dtos/generate-schedule.dto';

@Controller()
export class ScheduleController {
  constructor(private readonly scheduleService: ScheduleService) {}

  @Post('generate-schedule')
  @HttpCode(HttpStatus.OK)
  async generate(@Body() dto: GenerateScheduleDto) {
    const result = await this.scheduleService.generate(dto);
    return {
      data: {
        generated_by: result.source,
        total_entries: result.schedules.length,
        schedule: result.schedules,
      },
      message: 'Schedule generated successfully',
    };
  }

  @Get('schedule')
  async findAll(
    @Query('start_date') startDate?: string,
    @Query('end_date') endDate?: string,
  ) {
    const schedule = await this.scheduleService.findAll(startDate, endDate);
    return {
      data: {
        schedule,
        total: schedule.length,
      },
    };
  }
}
