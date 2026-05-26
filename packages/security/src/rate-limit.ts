import { RateLimiterMemory } from "rate-limiter-flexible";

export interface RateLimitConfig {
  points: number; // Number of requests
  duration: number; // Duration in seconds
  blockDuration?: number; // Block duration in seconds
}

export class RateLimiter {
  private static limiters = new Map<string, RateLimiterMemory>();

  static getLimiter(key: string, config: RateLimitConfig): RateLimiterMemory {
    if (!this.limiters.has(key)) {
      this.limiters.set(
        key,
        new RateLimiterMemory({
          points: config.points,
          duration: config.duration,
          blockDuration: config.blockDuration,
        }),
      );
    }
    return this.limiters.get(key)!;
  }

  /**
   * Check if request should be rate limited
   */
  static async checkRateLimit(
    identifier: string,
    config: RateLimitConfig,
    key: string = "default",
  ): Promise<{ allowed: boolean; remaining: number; resetTime?: Date }> {
    const limiter = this.getLimiter(key, config);

    try {
      const result = await limiter.consume(identifier);
      return {
        allowed: true,
        remaining: result.remainingPoints,
      };
    } catch (rej: any) {
      return {
        allowed: false,
        remaining: 0,
        resetTime: new Date(Date.now() + rej.msBeforeNext),
      };
    }
  }

  /**
   * Rate limit for API routes
   */
  static async apiRateLimit(identifier: string): Promise<{ allowed: boolean; remaining: number; resetTime?: Date }> {
    return this.checkRateLimit(identifier, {
      points: 100, // 100 requests
      duration: 60, // per minute
      blockDuration: 60, // block for 1 minute
    }, "api");
  }

  /**
   * Rate limit for upload endpoints
   */
  static async uploadRateLimit(identifier: string): Promise<{ allowed: boolean; remaining: number; resetTime?: Date }> {
    return this.checkRateLimit(identifier, {
      points: 5, // 5 uploads
      duration: 60, // per minute
      blockDuration: 300, // block for 5 minutes
    }, "upload");
  }

  /**
   * Rate limit for authentication endpoints
   */
  static async authRateLimit(identifier: string): Promise<{ allowed: boolean; remaining: number; resetTime?: Date }> {
    return this.checkRateLimit(identifier, {
      points: 5, // 5 attempts
      duration: 300, // per 5 minutes
      blockDuration: 900, // block for 15 minutes
    }, "auth");
  }

  /**
   * Rate limit for render jobs
   */
  static async renderRateLimit(identifier: string): Promise<{ allowed: boolean; remaining: number; resetTime?: Date }> {
    return this.checkRateLimit(identifier, {
      points: 10, // 10 renders
      duration: 3600, // per hour
      blockDuration: 3600, // block for 1 hour
    }, "render");
  }

  /**
   * Reset rate limit for identifier
   */
  static async resetRateLimit(identifier: string, key: string = "default"): Promise<void> {
    const limiter = this.getLimiter(key, { points: 100, duration: 60 });
    await limiter.delete(identifier);
  }
}
