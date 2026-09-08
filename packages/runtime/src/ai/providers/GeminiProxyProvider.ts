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
 * Dedicated provider for HanaokaYuzu/Gemini-API and reverse proxy web wrappers.
 * Supports custom base URLs (e.g. http://localhost:5000), cookie headers (__Secure-1PSID),
 * and dual-mode tool calling (native function calls or markdown JSON codeblock extraction).
 */
export class GeminiProxyProvider implements IAIProvider {
  public readonly id: AIProviderType = 'gemini-proxy';
  public readonly displayName = '🔄 Gemini Reverse Proxy (HanaokaYuzu / Local Web Proxy)';
  public readonly description = 'Free testing via HanaokaYuzu/Gemini-API or local Python FastAPI reverse proxy server';

  public async generate(
    prompt: string,
    history: AIMessage[],
    state: SceneSymbolicState | null,
    config: AIProviderConfig
  ): Promise<AIResponse> {
    const startTime = performance.now();
    const baseUrl = (config.baseUrl?.trim() || 'http://localhost:5000').replace(/\/+$/, '');
    const modelName = config.modelName?.trim() || 'gemini-2.0-flash';

    const systemPrompt = buildSystemPrompt(
      config.systemPrompt,
      config.customInstructions,
      state,
      true // Include JSON markdown action format for web wrappers
    );

    // Build headers including cookie if provided
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...(config.customHeaders || {})
    };

    if (config.cookies?.trim()) {
      headers['Cookie'] = config.cookies.trim();
      headers['X-Gemini-Cookies'] = config.cookies.trim();
    }
    if (config.apiKey?.trim()) {
      headers['Authorization'] = `Bearer ${config.apiKey.trim()}`;
    }

    // Try OpenAI-compatible endpoint first (standard for Gemini-FastAPI, web wrappers),
    // then fall back to /api/chat or Gemini REST proxy format.
    const openAiPayload = {
      model: modelName,
      messages: [
        { role: 'system', content: systemPrompt },
        ...history.slice(-6).map((m) => ({
          role: m.role === 'model' ? 'assistant' : m.role,
          content: m.content
        })),
        { role: 'user', content: prompt }
      ],
      tools: toOpenAITools(SCENE_AI_TOOLS),
      temperature: 0.2
    };

    let responseData: any = null;

    const endpoints = [
      `${baseUrl}/v1/chat/completions`,
      `${baseUrl}/chat/completions`,
      `${baseUrl}/api/chat`,
      `${baseUrl}/generate`
    ];

    let lastError: Error | null = null;

    for (const url of endpoints) {
      try {
        const resp = await fetch(url, {
          method: 'POST',
          headers,
          body: JSON.stringify(openAiPayload)
        });

        if (resp.ok) {
          responseData = await resp.json();
          break;
        } else if (resp.status !== 404) {
          // If server responded with error (e.g. 400 or 500), read error message
          const errText = await resp.text();
          throw new Error(`Proxy error (${resp.status}): ${errText}`);
        }
      } catch (e: any) {
        lastError = e;
        if (e.message && !e.message.includes('Failed to fetch') && !e.message.includes('404')) {
          throw e;
        }
      }
    }

    if (!responseData) {
      throw new Error(
        `Unable to reach Gemini Proxy at ${baseUrl}. Tried: ${endpoints.join(', ')}. ` +
        `Ensure your HanaokaYuzu proxy server is running (e.g. python scripts/gemini_web_proxy.py). ${lastError ? `Error: ${lastError.message}` : ''}`
      );
    }

    const latencyMs = Math.round(performance.now() - startTime);

    // Parse response
    let rawText = '';
    const toolCalls: AIToolCall[] = [];

    // Check OpenAI format
    const choice = responseData.choices?.[0];
    if (choice) {
      const msg = choice.message || {};
      rawText = msg.content || '';

      // Check native tool calls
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
    }
    // Check direct format e.g. { text: "...", actions: [...] } or { response: "..." }
    else if (responseData.text || responseData.response || responseData.content) {
      rawText = responseData.text || responseData.response || responseData.content || '';
      if (Array.isArray(responseData.actions)) {
        for (const a of responseData.actions) {
          if (a.tool || a.name) {
            toolCalls.push({ name: a.tool || a.name, args: a.args || a.parameters || {} });
          }
        }
      }
    }

    // Markdown extraction fallback (for web proxies returning code blocks)
    const { cleanText, toolCalls: extractedCalls } = extractToolCallsFromText(rawText);
    toolCalls.push(...extractedCalls);

    // If the model returned pure text without tool calls, inspect pedagogical intent
    // so the visual canvas always demonstrates what the AI is explaining
    if (toolCalls.length === 0) {
      const lower = prompt.toLowerCase();
      const coordMatch = prompt.match(/\(?\s*(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)\s*\)?/);
      if (lower.includes('vector') || lower.includes('arrow')) {
        const tx = coordMatch ? parseFloat(coordMatch[1]) : (state?.shapes?.triangle?.C?.[0] ?? 2);
        const ty = coordMatch ? parseFloat(coordMatch[2]) : (state?.shapes?.triangle?.C?.[1] ?? 4);
        toolCalls.push({ name: 'lock_user_input', args: { reason: 'Demonstrating 2D Vector & Components' } });
        toolCalls.push({ name: 'clear_highlights', args: {} });
        toolCalls.push({
          name: 'draw_vector',
          args: {
            startX: 0,
            startY: 0,
            endX: tx,
            endY: ty,
            label: `\\vec{v} = (${tx}, ${ty})`,
            showComponents: true,
            durationMs: 7000
          }
        });
        toolCalls.push({ name: 'highlight_point', args: { x: tx, y: ty, label: `Point (${tx}, ${ty})`, durationMs: 6000 } });
        toolCalls.push({ name: 'unlock_user_input', args: {} });
      } else if (coordMatch && (lower.includes('where') || lower.includes('locate') || lower.includes('find') || lower.includes('show') || lower.includes('point'))) {
        const qx = parseFloat(coordMatch[1]);
        const qy = parseFloat(coordMatch[2]);
        toolCalls.push({ name: 'locate_coordinate', args: { x: qx, y: qy, label: `(${qx}, ${qy})`, durationMs: 5000 } });
      }
    }

    return {
      text: cleanText || rawText,
      toolCalls,
      providerId: this.id,
      latencyMs
    };
  }

  public async testConnection(config: AIProviderConfig): Promise<ConnectionTestResult> {
    const startTime = performance.now();
    const baseUrl = (config.baseUrl?.trim() || 'http://localhost:5000').replace(/\/+$/, '');

    try {
      // 1. Try /health or /
      let pingOk = false;
      try {
        const ping = await fetch(`${baseUrl}/health`, { method: 'GET' });
        if (ping.ok) pingOk = true;
      } catch {
        // Continue to endpoint test
      }

      if (!pingOk) {
        try {
          const rootPing = await fetch(baseUrl, { method: 'GET' });
          if (rootPing.ok) pingOk = true;
        } catch {
          // Continue
        }
      }

      // 2. Try minimal test chat
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        ...(config.customHeaders || {})
      };
      if (config.cookies?.trim()) {
        headers['Cookie'] = config.cookies.trim();
        headers['X-Gemini-Cookies'] = config.cookies.trim();
      }
      if (config.apiKey?.trim()) {
        headers['Authorization'] = `Bearer ${config.apiKey.trim()}`;
      }

      const resp = await fetch(`${baseUrl}/v1/chat/completions`, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          model: config.modelName || 'gemini-2.0-flash',
          messages: [{ role: 'user', content: 'ping' }],
          max_tokens: 5
        })
      });

      const latencyMs = Math.round(performance.now() - startTime);

      if (resp.ok) {
        return {
          success: true,
          latencyMs,
          message: `Connected to Gemini Proxy at ${baseUrl}!`,
          modelUsed: config.modelName || 'gemini-2.0-flash'
        };
      }

      if (pingOk) {
        return {
          success: true,
          latencyMs,
          message: `Proxy server is online at ${baseUrl} (Health check OK).`
        };
      }

      const errText = await resp.text();
      return {
        success: false,
        latencyMs,
        message: `Proxy at ${baseUrl} returned HTTP ${resp.status}: ${errText.slice(0, 120)}`
      };
    } catch (e: any) {
      return {
        success: false,
        latencyMs: Math.round(performance.now() - startTime),
        message: `Could not connect to proxy at ${baseUrl}: ${e.message}`
      };
    }
  }
}
