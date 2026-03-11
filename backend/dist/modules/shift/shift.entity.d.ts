import { Schedule } from '../schedule/schedule.entity';
export declare class Shift {
    id: number;
    start_time: string;
    end_time: string;
    schedules: Schedule[];
}
