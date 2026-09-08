import { RateLimitConfig, RateLimitStatus } from './types';

export class RateLimiter {
  private requestTimestamps: number[] = [];
  private lastRequestTime = 0;
  private totalSessionRequests = 0;
  private config: RateLimitConfig;

  constructor(config?: Partial<RateLimitConfig>) {
    this.config = {
      maxRequestsPerMinute: config?.maxRequestsPerMinute ?? 15,
      minCooldownMs: config?.minCooldownMs ?? 1500,
      enabled: config?.enabled ?? true
    };
  }

  public updateConfig(newConfig: Partial<RateLimitConfig>): void {
    this.config = {
      ...this.config,
      ...newConfig
    };
  }

  public getConfig(): RateLimitConfig {
    return { ...this.config };
  }

  /**
   * Evaluates if a new request can proceed immediately.
   */
  public checkLimit(): RateLimitStatus {
    if (!this.config.enabled) {
      return {
        allowed: true,
        requestsThisMinute: 0,
        maxRequestsPerMinute: Infinity,
        remainingRequests: Infinity,
        waitMs: 0,
        totalSessionRequests: this.totalSessionRequests,
        cooldownActive: false
      };
    }

    const now = Date.now();
    const oneMinuteAgo = now - 60000;

    // Prune expired timestamps
    this.requestTimestamps = this.requestTimestamps.filter((t) => t > oneMinuteAgo);

    const count = this.requestTimestamps.length;
    const max = this.config.maxRequestsPerMinute;
    const cooldownMs = this.config.minCooldownMs ?? 1500;
    const timeSinceLast = now - this.lastRequestTime;

    // Check minimum cooldown
    if (this.lastRequestTime > 0 && timeSinceLast < cooldownMs) {
      const waitMs = cooldownMs - timeSinceLast;
      return {
        allowed: false,
        requestsThisMinute: count,
        maxRequestsPerMinute: max,
        remainingRequests: Math.max(0, max - count),
        waitMs,
        totalSessionRequests: this.totalSessionRequests,
        cooldownActive: true,
        reason: `Please wait ${(waitMs / 1000).toFixed(1)}s before sending another request.`
      };
    }

    // Check requests per minute
    if (count >= max) {
      const oldestInWindow = this.requestTimestamps[0];
      const waitMs = Math.max(100, 60000 - (now - oldestInWindow));
      return {
        allowed: false,
        requestsThisMinute: count,
        maxRequestsPerMinute: max,
        remainingRequests: 0,
        waitMs,
        totalSessionRequests: this.totalSessionRequests,
        cooldownActive: false,
        reason: `Rate limit reached (${max} req/min). Resets in ${(waitMs / 1000).toFixed(1)}s.`
      };
    }

    return {
      allowed: true,
      requestsThisMinute: count,
      maxRequestsPerMinute: max,
      remainingRequests: max - count,
      waitMs: 0,
      totalSessionRequests: this.totalSessionRequests,
      cooldownActive: false
    };
  }

  /**
   * Records that a request was executed.
   */
  public recordRequest(): void {
    const now = Date.now();
    this.requestTimestamps.push(now);
    this.lastRequestTime = now;
    this.totalSessionRequests++;
  }

  /**
   * Resets all tracking state.
   */
  public reset(): void {
    this.requestTimestamps = [];
    this.lastRequestTime = 0;
    this.totalSessionRequests = 0;
  }
}
