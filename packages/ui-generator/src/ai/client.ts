/**
 * AI Client for UI Generator
 *
 * Communicates with GLM-4.7 via OpenAI-compatible API.
 * Falls back to Claude if GLM is unavailable.
 */

import type { AIClientConfig, AIModel } from './types';

interface ChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

interface ChatCompletionResponse {
  choices: Array<{
    message: {
      content: string;
    };
    finish_reason: string;
  }>;
  usage?: {
    prompt_tokens: number;
    completion_tokens: number;
    total_tokens: number;
  };
}

/**
 * Get API configuration based on model
 */
function getModelConfig(model: AIModel): { baseUrl: string; envKey: string; modelId: string } {
  switch (model) {
    case 'glm-4.7':
    case 'glm-4-plus':
      return {
        baseUrl: process.env.ZAI_API_URL || 'https://open.bigmodel.cn/api/paas/v4',
        envKey: 'ZAI_API_KEY',
        modelId: model === 'glm-4.7' ? 'glm-4-flash' : 'glm-4-plus',
      };
    case 'claude-sonnet':
    case 'claude-opus':
      return {
        baseUrl: process.env.ANTHROPIC_API_URL || 'https://api.anthropic.com/v1',
        envKey: 'ANTHROPIC_API_KEY',
        modelId: model === 'claude-sonnet' ? 'claude-sonnet-4-20250514' : 'claude-opus-4-20250514',
      };
    default:
      return {
        baseUrl: process.env.ZAI_API_URL || 'https://open.bigmodel.cn/api/paas/v4',
        envKey: 'ZAI_API_KEY',
        modelId: 'glm-4-flash',
      };
  }
}

/**
 * AI Client class for making LLM requests
 */
export class AIClient {
  private model: AIModel;
  private baseUrl: string;
  private apiKey: string;
  private temperature: number;
  private maxTokens: number;

  constructor(config: AIClientConfig = {}) {
    this.model = config.model || 'glm-4.7';
    const modelConfig = getModelConfig(this.model);

    this.baseUrl = config.baseUrl || modelConfig.baseUrl;
    this.apiKey = config.apiKey || process.env[modelConfig.envKey] || '';
    this.temperature = config.temperature ?? 0.7;
    this.maxTokens = config.maxTokens ?? 4096;

    if (!this.apiKey) {
      console.warn(`Warning: No API key found for ${this.model}. Set ${modelConfig.envKey} environment variable.`);
    }
  }

  /**
   * Send a chat completion request
   */
  async chat(messages: ChatMessage[]): Promise<string> {
    const modelConfig = getModelConfig(this.model);

    // Handle Anthropic API differently
    if (this.model.startsWith('claude')) {
      return this.chatAnthropic(messages);
    }

    const response = await fetch(`${this.baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${this.apiKey}`,
      },
      body: JSON.stringify({
        model: modelConfig.modelId,
        messages,
        temperature: this.temperature,
        max_tokens: this.maxTokens,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`AI API error ${response.status}: ${errorText}`);
    }

    const data = (await response.json()) as ChatCompletionResponse;

    if (!data.choices?.[0]?.message?.content) {
      throw new Error('No content in AI response');
    }

    return data.choices[0].message.content;
  }

  /**
   * Handle Anthropic API format
   */
  private async chatAnthropic(messages: ChatMessage[]): Promise<string> {
    const systemMessage = messages.find((m) => m.role === 'system');
    const userMessages = messages.filter((m) => m.role !== 'system');

    const response = await fetch(`${this.baseUrl}/messages`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': this.apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: getModelConfig(this.model).modelId,
        max_tokens: this.maxTokens,
        system: systemMessage?.content,
        messages: userMessages.map((m) => ({
          role: m.role,
          content: m.content,
        })),
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Anthropic API error ${response.status}: ${errorText}`);
    }

    const data = (await response.json()) as {
      content: Array<{ type: string; text: string }>;
    };

    const textContent = data.content.find((c) => c.type === 'text');
    if (!textContent) {
      throw new Error('No text content in Anthropic response');
    }

    return textContent.text;
  }

  /**
   * Generate with JSON output format
   */
  async generateJSON<T>(systemPrompt: string, userPrompt: string): Promise<T> {
    const content = await this.chat([
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt },
    ]);

    // Extract JSON from response (handle markdown code blocks)
    const jsonMatch = content.match(/```(?:json)?\s*([\s\S]*?)```/);
    const jsonString = jsonMatch ? jsonMatch[1].trim() : content.trim();

    try {
      return JSON.parse(jsonString) as T;
    } catch (error) {
      throw new Error(`Failed to parse AI response as JSON: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Generate code with proper formatting
   */
  async generateCode(systemPrompt: string, userPrompt: string): Promise<string> {
    const content = await this.chat([
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt },
    ]);

    // Extract code from response (handle markdown code blocks)
    const codeMatch = content.match(/```(?:tsx?|typescript|javascript)?\s*([\s\S]*?)```/);
    return codeMatch ? codeMatch[1].trim() : content.trim();
  }
}

/**
 * Create an AI client with default configuration
 */
export function createAIClient(config?: AIClientConfig): AIClient {
  return new AIClient(config);
}

/**
 * Default AI client singleton
 */
let defaultClient: AIClient | null = null;

export function getDefaultClient(): AIClient {
  if (!defaultClient) {
    defaultClient = new AIClient();
  }
  return defaultClient;
}
