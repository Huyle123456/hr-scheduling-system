"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = () => ({
    port: parseInt(process.env.PORT ?? '3001', 10),
    groqApiKey: process.env.GROQ_API_KEY ?? '',
    dbPath: process.env.DB_PATH ?? './hr_schedule.sqlite',
});
//# sourceMappingURL=configuration.js.map