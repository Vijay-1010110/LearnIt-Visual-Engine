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
import { SCENE_AI_TOOLS, buildSystemPrompt } from '../tools';

export class GeminiOfficialProvider implements IAIProvider {
  public readonly id: AIProviderType = 'gemini-official';
  public readonly displayName = '⚡ Google Gemini (Official API)';
  public readonly description = 'Official Google AI Studio API key with native Gemini 1.5/2.0 Flash Function Calling';

  public async generate(
    prompt: string,
    history: AIMessage[],
    state: SceneSymbolicState | null,
    config: AIProviderConfig
  ): Promise<AIResponse> {
    const startTime = performance.now();
    const apiKey = config.apiKey?.trim();
    if (!apiKey) {
      throw new Error('Official Gemini API key is missing. Please enter your API key in AI Settings.');
    }

    const modelName = config.modelName?.trim() || 'gemini-1.5-flash';
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${apiKey}`;

    const systemInstructionText = buildSystemPrompt(
      config.systemPrompt,
      config.customInstructions,
      state,
      false
    );

    // Assemble messages
    const contents: any[] = [];
    // Include recent history (last 6 turns)
    const recentHistory = history.slice(-6);
    for (const msg of recentHistory) {
      contents.push({
        role: msg.role === 'user' ? 'user' : 'model',
        parts: [{ text: msg.content }]
      });
    }

    // Add current user prompt
    contents.push({
      role: 'user',
      parts: [{ text: prompt }]
    });

    const requestBody = {
      systemInstruction: {
        parts: [{ text: systemInstructionText }]
      },
      contents,
      tools: [
        {
          functionDeclarations: SCENE_AI_TOOLS
        }
      ]
    };

    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(requestBody)
    });

    const latencyMs = Math.round(performance.now() - startTime);

    if (!response.ok) {
      const errText = await response.text();
      throw new Error(`Gemini API error (${response.status}): ${errText}`);
    }

    const data = await response.json();
    const candidate = data.candidates?.[0];
    const parts = candidate?.content?.parts || [];

    let text = '';
    const toolCalls: AIToolCall[] = [];

    for (const part of parts) {
      if (part.text) {
        text += part.text;
      }
      if (part.functionCall) {
        toolCalls.push({
          name: part.functionCall.name,
          args: part.functionCall.args || {}
        });
      }
    }

    return {
      text,
      toolCalls,
      providerId: this.id,
      latencyMs,
      usage: data.usageMetadata ? {
        promptTokens: data.usageMetadata.promptTokenCount,
        completionTokens: data.usageMetadata.candidatesTokenCount,
        totalTokens: data.usageMetadata.totalTokenCount
      } : undefined
    };
  }

  public async testConnection(config: AIProviderConfig): Promise<ConnectionTestResult> {
    const startTime = performance.now();
    const apiKey = config.apiKey?.trim();
    if (!apiKey) {
      return { success: false, latencyMs: 0, message: 'API key is empty.' };
    }

    const modelName = config.modelName?.trim() || 'gemini-1.5-flash';
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${apiKey}`;

    try {
      const resp = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ role: 'user', parts: [{ text: 'Ping test. Reply with: OK' }] }]
        })
      });

      const latencyMs = Math.round(performance.now() - startTime);
      if (!resp.ok) {
        const err = await resp.text();
        return { success: false, latencyMs, message: `API returned HTTP ${resp.status}: ${err}` };
      }

      return {
        success: true,
        latencyMs,
        message: `Successfully connected to Gemini API (${modelName})!`,
        modelUsed: modelName
      };
    } catch (e: any) {
      return {
        success: false,
        latencyMs: Math.round(performance.now() - startTime),
        message: `Network error: ${e.message}`
      };
    }
  }
}
