import { Employee } from '../employee/employee.entity';
import { Location } from '../location/location.entity';
import { Shift } from '../shift/shift.entity';
export declare class Schedule {
    id: number;
    date: string;
    employee: Employee;
    location: Location;
    shift: Shift;
}
