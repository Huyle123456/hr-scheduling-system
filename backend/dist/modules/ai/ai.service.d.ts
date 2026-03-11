import { ConfigService } from '@nestjs/config';
export declare class AiService {
    private readonly config;
    private readonly logger;
    private readonly model;
    private readonly client;
    constructor(config: ConfigService);
    generate(prompt: string): Promise<string>;
}
