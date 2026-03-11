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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
var AiService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.AiService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const groq_sdk_1 = __importDefault(require("groq-sdk"));
let AiService = AiService_1 = class AiService {
    config;
    logger = new common_1.Logger(AiService_1.name);
    model = 'llama-3.3-70b-versatile';
    client;
    constructor(config) {
        this.config = config;
        const apiKey = this.config.get('groqApiKey');
        if (!apiKey) {
            this.logger.warn('GROQ_API_KEY is not set. AI generation will be unavailable.');
        }
        this.client = new groq_sdk_1.default({ apiKey: apiKey ?? 'not-set' });
    }
    async generate(prompt) {
        this.logger.log(`Sending prompt to ${this.model} (${prompt.length} chars)`);
        const response = await this.client.chat.completions.create({
            model: this.model,
            max_tokens: 16000,
            temperature: 0.2,
            messages: [{ role: 'user', content: prompt }],
        });
        const text = response.choices[0]?.message?.content;
        if (!text) {
            throw new Error('Groq returned no text content');
        }
        this.logger.log(`AI response received (${text.length} chars, finish_reason: ${response.choices[0].finish_reason})`);
        return text.trim();
    }
};
exports.AiService = AiService;
exports.AiService = AiService = AiService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService])
], AiService);
//# sourceMappingURL=ai.service.js.map