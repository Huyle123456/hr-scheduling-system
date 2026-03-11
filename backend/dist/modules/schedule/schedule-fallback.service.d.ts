import { Employee } from '../employee/employee.entity';
import { Location } from '../location/location.entity';
import { Shift } from '../shift/shift.entity';
export interface RawScheduleEntry {
    employee_id: number;
    location_id: number;
    shift_id: number;
    date: string;
}
export declare class ScheduleFallbackService {
    private readonly logger;
    generate(employees: Employee[], locations: Location[], shifts: Shift[], dates: string[]): RawScheduleEntry[];
}
