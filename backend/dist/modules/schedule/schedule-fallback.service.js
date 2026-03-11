"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var ScheduleFallbackService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.ScheduleFallbackService = void 0;
const common_1 = require("@nestjs/common");
let ScheduleFallbackService = ScheduleFallbackService_1 = class ScheduleFallbackService {
    logger = new common_1.Logger(ScheduleFallbackService_1.name);
    generate(employees, locations, shifts, dates) {
        this.logger.log(`Generating fallback schedule for ${employees.length} employees × ${dates.length} days`);
        const entries = [];
        const numShifts = shifts.length;
        const numLocations = locations.length;
        for (let dayIndex = 0; dayIndex < dates.length; dayIndex++) {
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
};
exports.ScheduleFallbackService = ScheduleFallbackService;
exports.ScheduleFallbackService = ScheduleFallbackService = ScheduleFallbackService_1 = __decorate([
    (0, common_1.Injectable)()
], ScheduleFallbackService);
//# sourceMappingURL=schedule-fallback.service.js.map