import { Injectable, Logger, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between } from 'typeorm';
import { Schedule } from './schedule.entity';
import { Employee } from '../employee/employee.entity';
import { Location } from '../location/location.entity';
import { Shift } from '../shift/shift.entity';
import { AiService } from '../ai/ai.service';
import { ScheduleFallbackService, RawScheduleEntry } from './schedule-fallback.service';
import { buildSchedulePrompt } from '../ai/prompts/schedule.prompt';

export type GenerationSource = 'ai' | 'fallback';

export interface GenerationResult {
  source: GenerationSource;
  schedules: Schedule[];
}

/**
 * Orchestrates AI-powered schedule generation with transparent fallback.
 *
 * Design decision: This service is the single entry point for generation.
 * It owns the "try AI → validate → fallback" flow. The schedule.service.ts
 * is a thin CRUD layer; this class holds the business logic for generation.
 */
@Injectable()
export class ScheduleGeneratorService {
  private readonly logger = new Logger(ScheduleGeneratorService.name);
  private readonly SCHEDULE_DAYS = 14;

  constructor(
    @InjectRepository(Schedule)
    private readonly scheduleRepo: Repository<Schedule>,
    @InjectRepository(Employee)
    private readonly employeeRepo: Repository<Employee>,
    @InjectRepository(Location)
    private readonly locationRepo: Repository<Location>,
    @InjectRepository(Shift)
    private readonly shiftRepo: Repository<Shift>,
    private readonly aiService: AiService,
    private readonly fallbackService: ScheduleFallbackService,
  ) {}

  async generate(startDate: string): Promise<GenerationResult> {
    const employees = await this.employeeRepo.find({ order: { id: 'ASC' } });
    if (employees.length === 0) {
      throw new BadRequestException('No employees found. Add employees first.');
    }

    const locations = await this.locationRepo.find({ order: { id: 'ASC' } });
    const shifts = await this.shiftRepo.find({ order: { id: 'ASC' } });
    const dates = this.buildDateRange(startDate, this.SCHEDULE_DAYS);
    const endDate = dates[dates.length - 1];

    // Clear existing schedule for this date range before regenerating
    await this.scheduleRepo
      .createQueryBuilder()
      .delete()
      .where('date >= :startDate AND date <= :endDate', { startDate, endDate })
      .execute();

    let rawEntries: RawScheduleEntry[];
    let source: GenerationSource;

    try {
      rawEntries = await this.generateWithAi(employees, locations, shifts, dates);
      source = 'ai';
      this.logger.log('Schedule generated successfully using AI');
    } catch (err) {
      this.logger.warn(`AI generation failed: ${(err as Error).message}. Using fallback.`);
      rawEntries = this.fallbackService.generate(employees, locations, shifts, dates);
      source = 'fallback';
    }

    const schedules = await this.persistEntries(rawEntries, employees, locations, shifts);
    return { source, schedules };
  }

  private async generateWithAi(
    employees: Employee[],
    locations: Location[],
    shifts: Shift[],
    dates: string[],
  ): Promise<RawScheduleEntry[]> {
    const prompt = buildSchedulePrompt(employees, locations, shifts, dates);
    const rawText = await this.aiService.generate(prompt);

    // Strip markdown code fences if the model adds them despite instructions
    const jsonText = rawText.replace(/^```(?:json)?\n?/m, '').replace(/\n?```$/m, '').trim();

    return this.validateAiResponse(jsonText, employees, dates);
  }

  /**
   * Validates the AI-returned JSON against our schema and business rules.
   * Any error here triggers the fallback — we never surface a broken schedule.
   */
  private validateAiResponse(
    jsonText: string,
    employees: Employee[],
    dates: string[],
  ): RawScheduleEntry[] {
    let parsed: unknown;
    try {
      parsed = JSON.parse(jsonText);
    } catch {
      throw new Error(`AI returned invalid JSON: ${jsonText.slice(0, 200)}`);
    }

    if (!Array.isArray(parsed)) {
      throw new Error('AI response is not a JSON array');
    }

    const expectedCount = employees.length * dates.length;
    if (parsed.length !== expectedCount) {
      throw new Error(
        `Expected ${expectedCount} entries, got ${parsed.length}`,
      );
    }

    // Check for required fields and duplicate employee+date pairs
    const seen = new Set<string>();
    for (const entry of parsed as any[]) {
      if (
        typeof entry.employee_id !== 'number' ||
        typeof entry.location_id !== 'number' ||
        typeof entry.shift_id !== 'number' ||
        typeof entry.date !== 'string'
      ) {
        throw new Error(`Invalid entry shape: ${JSON.stringify(entry)}`);
      }

      const key = `${entry.employee_id}:${entry.date}`;
      if (seen.has(key)) {
        throw new Error(`Duplicate entry for employee ${entry.employee_id} on ${entry.date}`);
      }
      seen.add(key);
    }

    return parsed as RawScheduleEntry[];
  }

  private async persistEntries(
    entries: RawScheduleEntry[],
    employees: Employee[],
    locations: Location[],
    shifts: Shift[],
  ): Promise<Schedule[]> {
    // Build lookup maps for O(1) resolution
    const empMap = new Map(employees.map((e) => [e.id, e]));
    const locMap = new Map(locations.map((l) => [l.id, l]));
    const shiftMap = new Map(shifts.map((s) => [s.id, s]));

    const schedules = entries.map((entry) => {
      const schedule = this.scheduleRepo.create({
        date: entry.date,
        employee: empMap.get(entry.employee_id),
        location: locMap.get(entry.location_id),
        shift: shiftMap.get(entry.shift_id),
      });
      return schedule;
    });

    // Bulk insert in chunks to avoid SQLite's variable limit (~999 per statement)
    const CHUNK_SIZE = 200;
    const saved: Schedule[] = [];
    for (let i = 0; i < schedules.length; i += CHUNK_SIZE) {
      const chunk = schedules.slice(i, i + CHUNK_SIZE);
      const result = await this.scheduleRepo.save(chunk);
      saved.push(...result);
    }

    return saved;
  }

  private buildDateRange(startDate: string, days: number): string[] {
    const dates: string[] = [];
    const start = new Date(startDate);
    for (let i = 0; i < days; i++) {
      const d = new Date(start);
      d.setDate(start.getDate() + i);
      dates.push(d.toISOString().split('T')[0]);
    }
    return dates;
  }
}
