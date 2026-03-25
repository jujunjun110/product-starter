import type { AiGateway } from '../../domain/gateways/ai.gateway';

/**
 * テスト・開発用の Stub 実装。
 * ANTHROPIC_API_KEY が未設定の場合に自動的に使用される。
 */
export class StubAiGateway implements AiGateway {
	constructor(
		private readonly fixedResponse: string = 'AIに「人生の意味」を聞いたら、「42」と答えました。さすが、計算だけは得意です。\n\n※ これはAPIキー未設定時のサンプル応答です。本物のAIに接続するには、ANTHROPIC_API_KEY を設定してください。',
	) {}

	async generate(_params: {
		systemPrompt: string;
		userPrompt: string;
		maxTokens: number;
	}): Promise<string> {
		return this.fixedResponse;
	}
}
