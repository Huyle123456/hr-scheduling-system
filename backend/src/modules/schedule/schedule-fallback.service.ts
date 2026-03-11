import { Injectable, Logger } from '@nestjs/common';
import { Employee } from '../employee/employee.entity';
import { Location } from '../location/location.entity';
import { Shift } from '../shift/shift.entity';

export interface RawScheduleEntry {
  employee_id: number;
  location_id: number;
  shift_id: number;
  date: string;
}

/**
 * Deterministic round-robin fallback when AI is unavailable.
 *
 * Algorithm:
 * For each date, we compute a day offset to rotate the starting assignment.
 * Each employee gets:
 *   - shift:    shifts[(employeeIndex + dayOffset)     % numShifts]
 *   - location: locations[(employeeIndex + dayOffset*2) % numLocations]
 *
 * The day offset uses a prime-like step (17) relative to employee count
 * to create good distribution even when counts are multiples of 3.
 *
 * This guarantees:
 *   - Every employee works every day (no days off modeled here)
 *   - No employee is double-booked (one entry per employee per date)
 *   - Shift/location assignments rotate day-by-day
 */
@Injectable()
export class ScheduleFallbackService {
  private readonly logger = new Logger(ScheduleFallbackService.name);

  generate(
    employees: Employee[],
    locations: Location[],
    shifts: Shift[],
    dates: string[],
  ): RawScheduleEntry[] {
    this.logger.log(
      `Generating fallback schedule for ${employees.length} employees × ${dates.length} days`,
    );

    const entries: RawScheduleEntry[] = [];
    const numShifts = shifts.length;
    const numLocations = locations.length;

    for (let dayIndex = 0; dayIndex < dates.length; dayIndex++) {
      // Offset rotates daily to avoid everyone being stuck on the same shift
      const dayOffset = (dayIndex * 17) % employees.length;

      for (let empIndex = 0; empIndex < employees.length; empIndex++) {
        const rotatedIndex = (empIndex + dayOffset) % employees.length;

        entries.push({
          employee_id: employees[empIndex].id,
          location_id: locations[rotatedIndex % numLocations].id,
          shift_id: shifts[rotatedIndex % numShifts].id,
          date: dates[dayIndex],
        });
      }
    }

    return entries;
  }
}
