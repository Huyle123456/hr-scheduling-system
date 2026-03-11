import { ScheduleService } from './schedule.service';
import { GenerateScheduleDto } from './dtos/generate-schedule.dto';
export declare class ScheduleController {
    private readonly scheduleService;
    constructor(scheduleService: ScheduleService);
    generate(dto: GenerateScheduleDto): Promise<{
        data: {
            generated_by: import("./schedule-generator.service").GenerationSource;
            total_entries: number;
            schedule: import("./schedule.entity").Schedule[];
        };
        message: string;
    }>;
    findAll(startDate?: string, endDate?: string): Promise<{
        data: {
            schedule: import("./schedule.entity").Schedule[];
            total: number;
        };
    }>;
}
