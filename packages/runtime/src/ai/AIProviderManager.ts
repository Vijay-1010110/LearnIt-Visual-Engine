import {
  IAIProvider,
  AIProviderType,
  AIProviderConfig,
  AIMessage,
  SceneSymbolicState,
  AIResponse,
  ConnectionTestResult
} from './types';
import { RateLimiter } from './RateLimiter';
import { DEFAULT_BASE_SYSTEM_PROMPT } from './tools';
import { OfflinePedagogicalProvider } from './providers/OfflinePedagogicalProvider';
import { GeminiOfficialProvider } from './providers/GeminiOfficialProvider';
import { GeminiProxyProvider } from './providers/GeminiProxyProvider';
import { OpenAICompatibleProvider } from './providers/OpenAICompatibleProvider';

const STORAGE_KEY = 'learnit_ai_provider_config';

export class AIProviderManager {
  private providers: Map<AIProviderType, IAIProvider> = new Map();
  private config: AIProviderConfig;
  private rateLimiter: RateLimiter;
  private history: AIMessage[] = [];

  constructor(initialConfig?: Partial<AIProviderConfig>) {
    // Register built-in providers
    this.registerProvider(new OfflinePedagogicalProvider());
    this.registerProvider(new GeminiOfficialProvider());
    this.registerProvider(new GeminiProxyProvider());
    this.registerProvider(new OpenAICompatibleProvider());

    // Load persisted configuration if in browser
    const persisted = this.loadPersistedConfig();

    this.config = {
      providerId: 'gemini-proxy',
      baseUrl: 'http://localhost:5000',
      apiKey: '',
      cookies: '__Secure-1PSID=g.a000CQkgzDvmPz0aw0zFpmK0I2LQK_fGrFo7HH-UmaaY1Z5Tqr7cRLvwSFmqfR_u_UAnfAePIAACgYKAcESARMSFQHGX2Mi6KQGaIidTidXTVV7CzGdQxoVAUF8yKpB3E9VwGF5SFeXWD9n4lVK0076; __Secure-1PSIDTS=sidts-CjYBXMw41c_ln6cyId_YD_fKHAP7fneviY_GbBje-Zy00NrJtlSySlh8KHOoPompWWt6KRjxkZgQAA',
      modelName: 'gemini-2.0-flash',
      systemPrompt: DEFAULT_BASE_SYSTEM_PROMPT,
      customInstructions: '',
      rateLimit: {
        maxRequestsPerMinute: 15,
        minCooldownMs: 1500,
        enabled: true
      },
      ...persisted,
      ...initialConfig
    };

    this.rateLimiter = new RateLimiter(this.config.rateLimit);
  }

  public registerProvider(provider: IAIProvider): void {
    this.providers.set(provider.id, provider);
  }

  public getProvider(id: AIProviderType): IAIProvider | undefined {
    return this.providers.get(id);
  }

  public getActiveProvider(): IAIProvider {
    const provider = this.providers.get(this.config.providerId);
    if (!provider) {
      // Fallback to offline provider
      return this.providers.get('offline')!;
    }
    return provider;
  }

  public getAllProviders(): IAIProvider[] {
    return Array.from(this.providers.values());
  }

  public setProvider(id: AIProviderType): void {
    if (!this.providers.has(id)) {
      throw new Error(`Unknown AI Provider: ${id}`);
    }
    this.config.providerId = id;
    this.persistConfig();
  }

  public updateConfig(updates: Partial<AIProviderConfig>): void {
    this.config = {
      ...this.config,
      ...updates
    };

    if (updates.rateLimit) {
      this.rateLimiter.updateConfig(updates.rateLimit);
    }

    this.persistConfig();
  }

  public getConfig(): AIProviderConfig {
    return { ...this.config };
  }

  public getRateLimiter(): RateLimiter {
    return this.rateLimiter;
  }

  public getHistory(): AIMessage[] {
    return [...this.history];
  }

  public clearHistory(): void {
    this.history = [];
  }

  /**
   * Generates a response using the active provider with automatic rate limiting
   * and fallback to the offline pedagogical planner if network error occurs.
   */
  public async generate(prompt: string, state: SceneSymbolicState | null): Promise<AIResponse> {
    const activeProvider = this.getActiveProvider();

    // 1. Check Rate Limit
    const limitStatus = this.rateLimiter.checkLimit();
    if (!limitStatus.allowed) {
      throw new Error(limitStatus.reason || 'Rate limit exceeded. Please wait a moment.');
    }

    // 2. Record request for rate limiting
    this.rateLimiter.recordRequest();

    try {
      const response = await activeProvider.generate(
        prompt,
        this.history,
        state,
        this.config
      );

      // If the model returned a known consumer web API refusal or glitch, trigger fallback
      const lowerResp = response.text.toLowerCase().trim();
      const isCannedRefusal =
        lowerResp.includes('encountered an error doing what you asked') ||
        lowerResp.includes('having a hard time fulfilling your request') ||
        lowerResp.includes('sorry, something went wrong');

      if (isCannedRefusal && activeProvider.id !== 'offline') {
        throw new Error('Gemini Web API returned a temporary service error');
      }

      // Append to memory history (capped at last 10 messages)
      this.history.push({ role: 'user', content: prompt });
      this.history.push({ role: 'model', content: response.text });
      if (this.history.length > 10) {
        this.history = this.history.slice(-10);
      }

      return response;
    } catch (err: any) {
      // If the active provider fails (e.g. proxy offline or bad API key) and it's not the offline provider,
      // fall back gracefully to the offline planner
      if (activeProvider.id !== 'offline') {
        console.warn(`[AIProviderManager] ${activeProvider.displayName} failed: ${err.message}. Falling back to Offline Planner.`);
        const fallbackProvider = this.providers.get('offline')!;
        const fallbackResponse = await fallbackProvider.generate(prompt, this.history, state, this.config);
        fallbackResponse.text = `*(⚠️ ${activeProvider.displayName} error: ${err.message}. Executed via Offline Planner)*\n\n` + fallbackResponse.text;
        return fallbackResponse;
      }
      throw err;
    }
  }

  /**
   * Tests the connection to the active provider.
   */
  public async testConnection(providerId?: AIProviderType): Promise<ConnectionTestResult> {
    const target = providerId ? this.providers.get(providerId) : this.getActiveProvider();
    if (!target) {
      return { success: false, latencyMs: 0, message: 'Provider not found.' };
    }
    return target.testConnection(this.config);
  }

  private persistConfig(): void {
    if (typeof localStorage !== 'undefined') {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(this.config));
      } catch (e) {
        console.warn('Failed to save AI config to localStorage:', e);
      }
    }
  }

  private loadPersistedConfig(): Partial<AIProviderConfig> {
    if (typeof localStorage !== 'undefined') {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          return parsed;
        }
      } catch (e) {
        console.warn('Failed to load AI config from localStorage:', e);
      }
    }
    return {};
  }
}
