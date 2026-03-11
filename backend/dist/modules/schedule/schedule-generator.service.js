"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
var ScheduleGeneratorService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.ScheduleGeneratorService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const schedule_entity_1 = require("./schedule.entity");
const employee_entity_1 = require("../employee/employee.entity");
const location_entity_1 = require("../location/location.entity");
const shift_entity_1 = require("../shift/shift.entity");
const ai_service_1 = require("../ai/ai.service");
const schedule_fallback_service_1 = require("./schedule-fallback.service");
const schedule_prompt_1 = require("../ai/prompts/schedule.prompt");
let ScheduleGeneratorService = ScheduleGeneratorService_1 = class ScheduleGeneratorService {
    scheduleRepo;
    employeeRepo;
    locationRepo;
    shiftRepo;
    aiService;
    fallbackService;
    logger = new common_1.Logger(ScheduleGeneratorService_1.name);
    SCHEDULE_DAYS = 14;
    constructor(scheduleRepo, employeeRepo, locationRepo, shiftRepo, aiService, fallbackService) {
        this.scheduleRepo = scheduleRepo;
        this.employeeRepo = employeeRepo;
        this.locationRepo = locationRepo;
        this.shiftRepo = shiftRepo;
        this.aiService = aiService;
        this.fallbackService = fallbackService;
    }
    async generate(startDate) {
        const employees = await this.employeeRepo.find({ order: { id: 'ASC' } });
        if (employees.length === 0) {
            throw new common_1.BadRequestException('No employees found. Add employees first.');
        }
        const locations = await this.locationRepo.find({ order: { id: 'ASC' } });
        const shifts = await this.shiftRepo.find({ order: { id: 'ASC' } });
        const dates = this.buildDateRange(startDate, this.SCHEDULE_DAYS);
        const endDate = dates[dates.length - 1];
        await this.scheduleRepo
            .createQueryBuilder()
            .delete()
            .where('date >= :startDate AND date <= :endDate', { startDate, endDate })
            .execute();
        let rawEntries;
        let source;
        try {
            rawEntries = await this.generateWithAi(employees, locations, shifts, dates);
            source = 'ai';
            this.logger.log('Schedule generated successfully using AI');
        }
        catch (err) {
            this.logger.warn(`AI generation failed: ${err.message}. Using fallback.`);
            rawEntries = this.fallbackService.generate(employees, locations, shifts, dates);
            source = 'fallback';
        }
        const schedules = await this.persistEntries(rawEntries, employees, locations, shifts);
        return { source, schedules };
    }
    async generateWithAi(employees, locations, shifts, dates) {
        const prompt = (0, schedule_prompt_1.buildSchedulePrompt)(employees, locations, shifts, dates);
        const rawText = await this.aiService.generate(prompt);
        const jsonText = rawText.replace(/^```(?:json)?\n?/m, '').replace(/\n?```$/m, '').trim();
        return this.validateAiResponse(jsonText, employees, dates);
    }
    validateAiResponse(jsonText, employees, dates) {
        let parsed;
        try {
            parsed = JSON.parse(jsonText);
        }
        catch {
            throw new Error(`AI returned invalid JSON: ${jsonText.slice(0, 200)}`);
        }
        if (!Array.isArray(parsed)) {
            throw new Error('AI response is not a JSON array');
        }
        const expectedCount = employees.length * dates.length;
        if (parsed.length !== expectedCount) {
            throw new Error(`Expected ${expectedCount} entries, got ${parsed.length}`);
        }
        const seen = new Set();
        for (const entry of parsed) {
            if (typeof entry.employee_id !== 'number' ||
                typeof entry.location_id !== 'number' ||
                typeof entry.shift_id !== 'number' ||
                typeof entry.date !== 'string') {
                throw new Error(`Invalid entry shape: ${JSON.stringify(entry)}`);
            }
            const key = `${entry.employee_id}:${entry.date}`;
            if (seen.has(key)) {
                throw new Error(`Duplicate entry for employee ${entry.employee_id} on ${entry.date}`);
            }
            seen.add(key);
        }
        return parsed;
    }
    async persistEntries(entries, employees, locations, shifts) {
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
        const CHUNK_SIZE = 200;
        const saved = [];
        for (let i = 0; i < schedules.length; i += CHUNK_SIZE) {
            const chunk = schedules.slice(i, i + CHUNK_SIZE);
            const result = await this.scheduleRepo.save(chunk);
            saved.push(...result);
        }
        return saved;
    }
    buildDateRange(startDate, days) {
        const dates = [];
        const start = new Date(startDate);
        for (let i = 0; i < days; i++) {
            const d = new Date(start);
            d.setDate(start.getDate() + i);
            dates.push(d.toISOString().split('T')[0]);
        }
        return dates;
    }
};
exports.ScheduleGeneratorService = ScheduleGeneratorService;
exports.ScheduleGeneratorService = ScheduleGeneratorService = ScheduleGeneratorService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(schedule_entity_1.Schedule)),
    __param(1, (0, typeorm_1.InjectRepository)(employee_entity_1.Employee)),
    __param(2, (0, typeorm_1.InjectRepository)(location_entity_1.Location)),
    __param(3, (0, typeorm_1.InjectRepository)(shift_entity_1.Shift)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        ai_service_1.AiService,
        schedule_fallback_service_1.ScheduleFallbackService])
], ScheduleGeneratorService);
//# sourceMappingURL=schedule-generator.service.js.map