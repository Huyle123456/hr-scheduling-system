import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Schedule } from './schedule.entity';
import { ScheduleGeneratorService, GenerationResult } from './schedule-generator.service';
import { GenerateScheduleDto } from './dtos/generate-schedule.dto';

@Injectable()
export class ScheduleService {
  constructor(
    @InjectRepository(Schedule)
    private readonly scheduleRepo: Repository<Schedule>,
    private readonly generatorService: ScheduleGeneratorService,
  ) {}

  async generate(dto: GenerateScheduleDto): Promise<GenerationResult> {
    const startDate = dto.start_date ?? new Date().toISOString().split('T')[0];
    return this.generatorService.generate(startDate);
  }

  async findAll(startDate?: string, endDate?: string): Promise<Schedule[]> {
    const query = this.scheduleRepo
      .createQueryBuilder('s')
      .leftJoinAndSelect('s.employee', 'employee')
      .leftJoinAndSelect('s.location', 'location')
      .leftJoinAndSelect('s.shift', 'shift')
      .orderBy('s.date', 'ASC')
      .addOrderBy('employee.id', 'ASC');

    if (startDate) {
      query.andWhere('s.date >= :startDate', { startDate });
    }
    if (endDate) {
      query.andWhere('s.date <= :endDate', { endDate });
    }

    return query.getMany();
  }
}
