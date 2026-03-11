"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.buildSchedulePrompt = buildSchedulePrompt;
function buildSchedulePrompt(employees, locations, shifts, dates) {
    const totalEntries = employees.length * dates.length;
    const startDate = dates[0];
    const endDate = dates[dates.length - 1];
    const employeeList = JSON.stringify(employees.map((e) => ({ id: e.id, name: e.name })));
    const locationList = JSON.stringify(locations.map((l) => ({ id: l.id, name: l.name })));
    const shiftList = JSON.stringify(shifts.map((s) => ({
        id: s.id,
        start_time: s.start_time,
        end_time: s.end_time,
    })));
    return `You are an HR scheduling assistant. Generate a ${dates.length}-day work schedule.

CONSTRAINTS (strictly enforce ALL of the following):
1. Each employee must appear exactly ONCE per day (one shift assignment per employee per day).
2. No employee may be double-booked on the same date.
3. Distribute shifts fairly: rotate shift slots (morning/midday/evening) across employees and days.
4. Rotate locations: each employee should visit different locations across the period.
5. Spread employees evenly across locations each day (roughly ${Math.ceil(employees.length / locations.length)} employees per location per day).

EMPLOYEES:
${employeeList}

LOCATIONS:
${locationList}

SHIFTS:
${shiftList}

DATE RANGE: ${startDate} to ${endDate} (${dates.length} days)
ALL DATES: ${JSON.stringify(dates)}

OUTPUT FORMAT:
Return ONLY a valid JSON array. No markdown, no explanation, no code fences.
Each element must have exactly these fields:
  - employee_id: integer
  - location_id: integer
  - shift_id: integer
  - date: string (ISO 8601, e.g. "2026-03-11")

The array must contain exactly ${totalEntries} entries (${employees.length} employees × ${dates.length} days).

Example of two valid entries:
[{"employee_id":1,"location_id":2,"shift_id":1,"date":"${startDate}"},{"employee_id":2,"location_id":3,"shift_id":2,"date":"${startDate}"}]

BEGIN JSON ARRAY:`;
}
//# sourceMappingURL=schedule.prompt.js.map