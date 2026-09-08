export type AIProviderType =
  | 'gemini-official'
  | 'gemini-proxy'
  | 'openai-compatible'
  | 'offline';

export interface SceneSymbolicState {
  plane: {
    xRange: [number, number];
    yRange: [number, number];
    xStep: number;
    yStep: number;
  };
  shapes: Record<string, any>;
  rotationCenter: [number, number];
  currentAngleDeg: number;
  availableControls: {
    id: string;
    type: 'slider' | 'button' | 'select';
    label: string;
    currentValue?: number | string;
    min?: number;
    max?: number;
  }[];
}

export interface AIMessage {
  role: 'user' | 'assistant' | 'system' | 'model';
  content: string;
}

export interface AIToolCall {
  name: string;
  args: Record<string, any>;
}

export interface AIResponse {
  text: string;
  toolCalls: AIToolCall[];
  providerId?: string;
  latencyMs?: number;
  usage?: {
    promptTokens?: number;
    completionTokens?: number;
    totalTokens?: number;
  };
}

export interface RateLimitConfig {
  maxRequestsPerMinute: number;
  minCooldownMs?: number;
  enabled?: boolean;
}

export interface RateLimitStatus {
  allowed: boolean;
  requestsThisMinute: number;
  maxRequestsPerMinute: number;
  remainingRequests: number;
  waitMs: number;
  totalSessionRequests: number;
  cooldownActive: boolean;
  reason?: string;
}

export interface AIProviderConfig {
  providerId: AIProviderType;
  baseUrl?: string;
  apiKey?: string;
  cookies?: string; // e.g. __Secure-1PSID=... for HanaokaYuzu/Gemini-API
  modelName?: string;
  customHeaders?: Record<string, string>;
  systemPrompt?: string;
  customInstructions?: string;
  rateLimit?: RateLimitConfig;
}

export interface ConnectionTestResult {
  success: boolean;
  latencyMs: number;
  message: string;
  modelUsed?: string;
}

/**
 * Universal interface that every AI provider backend implements.
 */
export interface IAIProvider {
  readonly id: AIProviderType;
  readonly displayName: string;
  readonly description: string;

  /**
   * Generates a completion and extracts scene tool calls.
   */
  generate(
    prompt: string,
    history: AIMessage[],
    state: SceneSymbolicState | null,
    config: AIProviderConfig
  ): Promise<AIResponse>;

  /**
   * Health-check / ping connection to the provider.
   */
  testConnection(config: AIProviderConfig): Promise<ConnectionTestResult>;
}
