import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Groq from 'groq-sdk';

/**
 * Thin wrapper around the Groq SDK.
 *
 * Design decision: This service only knows about "send prompt, get text back".
 * It has no scheduling domain knowledge. Prompt construction and response
 * validation live in the schedule domain, keeping AI concerns isolated.
 *
 * Using Groq with llama-3.3-70b-versatile: fast inference, generous free tier,
 * no daily quota limits (only per-minute rate limits).
 */
@Injectable()
export class AiService {
  private readonly logger = new Logger(AiService.name);
  private readonly model = 'llama-3.3-70b-versatile';
  private readonly client: Groq;

  constructor(private readonly config: ConfigService) {
    const apiKey = this.config.get<string>('groqApiKey');
    if (!apiKey) {
      this.logger.warn(
        'GROQ_API_KEY is not set. AI generation will be unavailable.',
      );
    }
    this.client = new Groq({ apiKey: apiKey ?? 'not-set' });
  }

  /**
   * Sends a prompt to Groq and returns the raw text response.
   * Throws on network/API errors — callers must handle fallback.
   */
  async generate(prompt: string): Promise<string> {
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

    this.logger.log(
      `AI response received (${text.length} chars, finish_reason: ${response.choices[0].finish_reason})`,
    );
    return text.trim();
  }
}
