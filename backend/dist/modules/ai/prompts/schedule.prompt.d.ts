import { Employee } from '../../employee/employee.entity';
import { Location } from '../../location/location.entity';
import { Shift } from '../../shift/shift.entity';
export declare function buildSchedulePrompt(employees: Employee[], locations: Location[], shifts: Shift[], dates: string[]): string;
