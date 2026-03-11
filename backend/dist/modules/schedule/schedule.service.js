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
Object.defineProperty(exports, "__esModule", { value: true });
exports.ScheduleService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const schedule_entity_1 = require("./schedule.entity");
const schedule_generator_service_1 = require("./schedule-generator.service");
let ScheduleService = class ScheduleService {
    scheduleRepo;
    generatorService;
    constructor(scheduleRepo, generatorService) {
        this.scheduleRepo = scheduleRepo;
        this.generatorService = generatorService;
    }
    async generate(dto) {
        const startDate = dto.start_date ?? new Date().toISOString().split('T')[0];
        return this.generatorService.generate(startDate);
    }
    async findAll(startDate, endDate) {
        const query = this.scheduleRepo
            .createQueryBuilder('s')
            .leftJoinAndSelect('s.employee', 'employee')
            .leftJoinAndSelect('s.location', 'location')
            .leftJoinAndSelect('s.shift', 'shift')
            .orderBy('s.date', 'ASC')
            .addOrderBy('employee.id', 'ASC');
        if (startDate) {
            query.andWhere('s.date >= :startDate', { startDate });
        }
        if (endDate) {
            query.andWhere('s.date <= :endDate', { endDate });
        }
        return query.getMany();
    }
};
exports.ScheduleService = ScheduleService;
exports.ScheduleService = ScheduleService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(schedule_entity_1.Schedule)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        schedule_generator_service_1.ScheduleGeneratorService])
], ScheduleService);
//# sourceMappingURL=schedule.service.js.map