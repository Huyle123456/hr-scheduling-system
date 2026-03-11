import { getSchedule } from '@/lib/api';
import { ScheduleTable } from '@/components/ScheduleTable';
import { GenerateButton } from '@/components/GenerateButton';
import { AddEmployeeForm } from '@/components/AddEmployeeForm';
import { ScheduleEntry } from '@/types/schedule.types';

/**
 * Server Component — fetches data at render time (after router.refresh()).
 * Client interactivity lives in GenerateButton and AddEmployeeForm (Client Components).
 *
 * Pattern: "Server shell, Client islands" — keeps the bundle small while
 * allowing button click + loading state without full page navigation.
 */
export default async function SchedulePage() {
  let entries: ScheduleEntry[] = [];

  try {
    const res = await getSchedule();
    entries = res.data.schedule;
  } catch {
    // Backend might not be running yet — show empty state gracefully
  }

  const dates = Array.from(new Set(entries.map((e) => e.date))).sort();
  const startDate = dates[0];
  const endDate = dates[dates.length - 1];

  return (
    <main className="min-h-screen bg-gray-50">
      <div className="max-w-screen-2xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900">HR Scheduling System</h1>
          <p className="text-sm text-gray-500 mt-1">
            AI-powered 2-week schedule for 50 employees across 3 locations
          </p>
        </div>

        {/* Action bar */}
        <div className="flex flex-wrap items-center gap-4 mb-6 p-4 bg-white rounded-lg border border-gray-200">
          <GenerateButton />
          <div className="w-px h-6 bg-gray-200 hidden sm:block" />
          <AddEmployeeForm />
        </div>

        {/* Stats */}
        {entries.length > 0 && (
          <div className="flex gap-4 mb-4 text-sm text-gray-600">
            <span>
              <strong className="text-gray-900">{entries.length}</strong> assignments
            </span>
            <span>
              <strong className="text-gray-900">
                {new Set(entries.map((e) => e.employee.id)).size}
              </strong>{' '}
              employees
            </span>
            {startDate && endDate && (
              <span>
                {startDate} → {endDate}
              </span>
            )}
          </div>
        )}

        {/* Schedule table */}
        <ScheduleTable entries={entries} />
      </div>
    </main>
  );
}
