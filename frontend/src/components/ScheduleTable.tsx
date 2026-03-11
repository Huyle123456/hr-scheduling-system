import { ScheduleEntry } from '@/types/schedule.types';

interface Props {
  entries: ScheduleEntry[];
}

// Color-code shift slots for quick visual scanning
function shiftColor(startTime: string): string {
  if (startTime === '09:00') return 'bg-blue-100 text-blue-800';
  if (startTime === '12:00') return 'bg-amber-100 text-amber-800';
  return 'bg-purple-100 text-purple-800';
}

export function ScheduleTable({ entries }: Props) {
  if (entries.length === 0) {
    return (
      <div className="text-center py-16 text-gray-400 text-sm">
        No schedule generated yet. Click &ldquo;Generate Schedule&rdquo; to begin.
      </div>
    );
  }

  // Build a pivot table: rows = employees, columns = dates
  const employees = Array.from(
    new Map(entries.map((e) => [e.employee.id, e.employee])).values(),
  ).sort((a, b) => a.id - b.id);

  const dates = Array.from(new Set(entries.map((e) => e.date))).sort();

  // O(n) lookup map: "employeeId:date" → ScheduleEntry
  const cellMap = new Map(entries.map((e) => [`${e.employee.id}:${e.date}`, e]));

  // Format date header: "Mon 11/3"
  function formatDateHeader(iso: string) {
    const d = new Date(iso + 'T00:00:00');
    return d.toLocaleDateString('en-US', { weekday: 'short', month: 'numeric', day: 'numeric' });
  }

  return (
    <div className="overflow-x-auto rounded-lg border border-gray-200 shadow-sm">
      <table className="text-xs border-collapse min-w-full">
        <thead>
          <tr className="bg-gray-50">
            <th className="sticky left-0 z-10 bg-gray-50 px-3 py-2 text-left font-semibold text-gray-600 border-b border-r border-gray-200 min-w-[120px]">
              Employee
            </th>
            {dates.map((date) => (
              <th
                key={date}
                className="px-2 py-2 text-center font-semibold text-gray-600 border-b border-r border-gray-200 min-w-[90px] whitespace-nowrap"
              >
                {formatDateHeader(date)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {employees.map((emp, rowIdx) => (
            <tr
              key={emp.id}
              className={rowIdx % 2 === 0 ? 'bg-white' : 'bg-gray-50/50'}
            >
              <td className="sticky left-0 z-10 bg-inherit px-3 py-1.5 font-medium text-gray-700 border-r border-b border-gray-200 whitespace-nowrap">
                {emp.name}
              </td>
              {dates.map((date) => {
                const entry = cellMap.get(`${emp.id}:${date}`);
                if (!entry) {
                  return (
                    <td key={date} className="px-1 py-1.5 border-r border-b border-gray-200 text-center text-gray-300">
                      —
                    </td>
                  );
                }
                return (
                  <td key={date} className="px-1 py-1.5 border-r border-b border-gray-200">
                    <div className="flex flex-col gap-0.5 items-center">
                      <span className={`px-1.5 py-0.5 rounded text-[10px] font-medium ${shiftColor(entry.shift.start_time)}`}>
                        {entry.shift.start_time}–{entry.shift.end_time}
                      </span>
                      <span className="text-gray-500 text-[10px]">{entry.location.name}</span>
                    </div>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
