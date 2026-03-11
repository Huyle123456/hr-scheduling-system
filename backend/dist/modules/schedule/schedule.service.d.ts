import { Repository } from 'typeorm';
import { Schedule } from './schedule.entity';
import { ScheduleGeneratorService, GenerationResult } from './schedule-generator.service';
import { GenerateScheduleDto } from './dtos/generate-schedule.dto';
export declare class ScheduleService {
    private readonly scheduleRepo;
    private readonly generatorService;
    constructor(scheduleRepo: Repository<Schedule>, generatorService: ScheduleGeneratorService);
    generate(dto: GenerateScheduleDto): Promise<GenerationResult>;
    findAll(startDate?: string, endDate?: string): Promise<Schedule[]>;
}
