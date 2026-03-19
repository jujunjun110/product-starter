import Anthropic from '@anthropic-ai/sdk';
import type { AiGateway } from '../../domain/gateways/ai.gateway';

/**
 * Anthropic Claude API を使用した AiGateway 実装。
 * model はコンストラクタでオプション指定可能。デフォルト: claude-haiku-4-5-20251001
 */
export class AnthropicAiGateway implements AiGateway {
	private readonly client: Anthropic;

	constructor(
		private readonly apiKey: string,
		private readonly model: string = 'claude-haiku-4-5-20251001',
	) {
		this.client = new Anthropic({ apiKey });
	}

	async generate(params: {
		systemPrompt: string;
		userPrompt: string;
		maxTokens: number;
	}): Promise<string> {
		const message = await this.client.messages.create({
			model: this.model,
			max_tokens: params.maxTokens,
			system: params.systemPrompt,
			messages: [{ role: 'user', content: params.userPrompt }],
		});

		const content = message.content[0];
		if (content.type !== 'text') {
			throw new Error('Unexpected response type from Claude API');
		}
		return content.text;
	}
}
