import { Repository } from 'typeorm';
import { Schedule } from './schedule.entity';
import { Employee } from '../employee/employee.entity';
import { Location } from '../location/location.entity';
import { Shift } from '../shift/shift.entity';
import { AiService } from '../ai/ai.service';
import { ScheduleFallbackService } from './schedule-fallback.service';
export type GenerationSource = 'ai' | 'fallback';
export interface GenerationResult {
    source: GenerationSource;
    schedules: Schedule[];
}
export declare class ScheduleGeneratorService {
    private readonly scheduleRepo;
    private readonly employeeRepo;
    private readonly locationRepo;
    private readonly shiftRepo;
    private readonly aiService;
    private readonly fallbackService;
    private readonly logger;
    private readonly SCHEDULE_DAYS;
    constructor(scheduleRepo: Repository<Schedule>, employeeRepo: Repository<Employee>, locationRepo: Repository<Location>, shiftRepo: Repository<Shift>, aiService: AiService, fallbackService: ScheduleFallbackService);
    generate(startDate: string): Promise<GenerationResult>;
    private generateWithAi;
    private validateAiResponse;
    private persistEntries;
    private buildDateRange;
}
