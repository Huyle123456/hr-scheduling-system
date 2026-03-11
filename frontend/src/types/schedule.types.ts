export interface Employee {
  id: number;
  name: string;
}

export interface Location {
  id: number;
  name: string;
}

export interface Shift {
  id: number;
  start_time: string;
  end_time: string;
}

export interface ScheduleEntry {
  id: number;
  date: string;
  employee: Employee;
  location: Location;
  shift: Shift;
}

export interface ScheduleResponse {
  data: {
    schedule: ScheduleEntry[];
    total: number;
  };
}

export interface GenerateResponse {
  data: {
    generated_by: 'ai' | 'fallback';
    total_entries: number;
    schedule: ScheduleEntry[];
  };
  message: string;
}
