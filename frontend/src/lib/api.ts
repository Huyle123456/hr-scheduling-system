import { ScheduleResponse, GenerateResponse } from '@/types/schedule.types';

const BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001';

async function fetchJson<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ message: res.statusText }));
    throw new Error(err.message ?? `Request failed: ${res.status}`);
  }
  return res.json() as Promise<T>;
}

export async function getSchedule(startDate?: string, endDate?: string): Promise<ScheduleResponse> {
  const params = new URLSearchParams();
  if (startDate) params.set('start_date', startDate);
  if (endDate) params.set('end_date', endDate);
  const qs = params.toString() ? `?${params.toString()}` : '';
  return fetchJson<ScheduleResponse>(`${BASE_URL}/schedule${qs}`, {
    // No-store ensures the Server Component always fetches fresh data after generation
    cache: 'no-store',
  });
}

export async function generateSchedule(startDate?: string): Promise<GenerateResponse> {
  return fetchJson<GenerateResponse>(`${BASE_URL}/generate-schedule`, {
    method: 'POST',
    body: JSON.stringify({ start_date: startDate }),
  });
}

export async function addEmployee(name: string): Promise<{ data: { id: number; name: string } }> {
  return fetchJson(`${BASE_URL}/employees`, {
    method: 'POST',
    body: JSON.stringify({ name }),
  });
}
