import {
  IAIProvider,
  AIProviderType,
  AIProviderConfig,
  AIMessage,
  SceneSymbolicState,
  AIResponse,
  AIToolCall,
  ConnectionTestResult
} from '../types';
import {
  SCENE_AI_TOOLS,
  toOpenAITools,
  extractToolCallsFromText,
  buildSystemPrompt
} from '../tools';

/**
 * Universal OpenAI-compatible client for Ollama, LM Studio, vLLM, Groq, DeepSeek, and OpenAI.
 */
export class OpenAICompatibleProvider implements IAIProvider {
  public readonly id: AIProviderType = 'openai-compatible';
  public readonly displayName = '🦙 OpenAI-Compatible (Ollama / LM Studio / Groq / DeepSeek)';
  public readonly description = 'Connects to any OpenAI-compatible endpoint (Local Ollama, LM Studio, or cloud providers)';

  public async generate(
    prompt: string,
    history: AIMessage[],
    state: SceneSymbolicState | null,
    config: AIProviderConfig
  ): Promise<AIResponse> {
    const startTime = performance.now();
    const baseUrl = (config.baseUrl?.trim() || 'http://localhost:11434').replace(/\/+$/, '');
    const modelName = config.modelName?.trim() || 'llama3.2';

    const systemPrompt = buildSystemPrompt(
      config.systemPrompt,
      config.customInstructions,
      state,
      true // also include action format instructions for local models
    );

    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...(config.customHeaders || {})
    };

    if (config.apiKey?.trim()) {
      headers['Authorization'] = `Bearer ${config.apiKey.trim()}`;
    }

    const messages = [
      { role: 'system', content: systemPrompt },
      ...history.slice(-6).map((m) => ({
        role: m.role === 'model' ? 'assistant' : m.role,
        content: m.content
      })),
      { role: 'user', content: prompt }
    ];

    const endpoint = baseUrl.endsWith('/v1')
      ? `${baseUrl}/chat/completions`
      : `${baseUrl}/v1/chat/completions`;

    const requestBody: any = {
      model: modelName,
      messages,
      temperature: 0.2
    };

    // Include native tools
    try {
      requestBody.tools = toOpenAITools(SCENE_AI_TOOLS);
    } catch {
      // Ignore if tool conversion fails
    }

    const response = await fetch(endpoint, {
      method: 'POST',
      headers,
      body: JSON.stringify(requestBody)
    });

    const latencyMs = Math.round(performance.now() - startTime);

    if (!response.ok) {
      const errText = await response.text();
      throw new Error(`OpenAI-compatible server error (${response.status}): ${errText}`);
    }

    const data = await response.json();
    const choice = data.choices?.[0];
    const msg = choice?.message || {};
    let rawText = msg.content || '';

    const toolCalls: AIToolCall[] = [];

    // 1. Check native tool_calls
    if (Array.isArray(msg.tool_calls)) {
      for (const tc of msg.tool_calls) {
        try {
          const args = typeof tc.function?.arguments === 'string'
            ? JSON.parse(tc.function.arguments)
            : tc.function?.arguments || {};
          toolCalls.push({ name: tc.function.name, args });
        } catch {
          // Ignore parse errors
        }
      }
    }

    // 2. Markdown action code block extraction fallback
    const { cleanText, toolCalls: extracted } = extractToolCallsFromText(rawText);
    toolCalls.push(...extracted);

    return {
      text: cleanText || rawText,
      toolCalls,
      providerId: this.id,
      latencyMs,
      usage: data.usage ? {
        promptTokens: data.usage.prompt_tokens,
        completionTokens: data.usage.completion_tokens,
        totalTokens: data.usage.total_tokens
      } : undefined
    };
  }

  public async testConnection(config: AIProviderConfig): Promise<ConnectionTestResult> {
    const startTime = performance.now();
    const baseUrl = (config.baseUrl?.trim() || 'http://localhost:11434').replace(/\/+$/, '');
    const modelName = config.modelName?.trim() || 'llama3.2';

    const endpoint = baseUrl.endsWith('/v1')
      ? `${baseUrl}/chat/completions`
      : `${baseUrl}/v1/chat/completions`;

    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...(config.customHeaders || {})
    };
    if (config.apiKey?.trim()) {
      headers['Authorization'] = `Bearer ${config.apiKey.trim()}`;
    }

    try {
      const resp = await fetch(endpoint, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          model: modelName,
          messages: [{ role: 'user', content: 'ping' }],
          max_tokens: 5
        })
      });

      const latencyMs = Math.round(performance.now() - startTime);

      if (resp.ok) {
        return {
          success: true,
          latencyMs,
          message: `Connected to ${baseUrl} (${modelName})!`,
          modelUsed: modelName
        };
      }

      const err = await resp.text();
      return {
        success: false,
        latencyMs,
        message: `Endpoint returned HTTP ${resp.status}: ${err.slice(0, 120)}`
      };
    } catch (e: any) {
      return {
        success: false,
        latencyMs: Math.round(performance.now() - startTime),
        message: `Connection failed: ${e.message}`
      };
    }
  }
}
