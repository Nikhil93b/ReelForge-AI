import { logger } from './logger';
import { RateLimitError } from './errorTracking';

interface RateLimitConfig {
  windowMs: number;
  maxRequests: number;
  skipSuccessfulRequests?: boolean;
  skipFailedRequests?: boolean;
}

interface RateLimitInfo {
  count: number;
  resetTime: number;
  remaining: number;
}

class RateLimiter {
  private requests: Map<string, number[]> = new Map();
  private config: RateLimitConfig;

  constructor(config: RateLimitConfig) {
    this.config = config;
  }

  check(key: string): RateLimitInfo {
    const now = Date.now();
    const windowStart = now - this.config.windowMs;
    
    let timestamps = this.requests.get(key) || [];
    
    // Remove old timestamps outside the window
    timestamps = timestamps.filter(timestamp => timestamp > windowStart);
    
    if (timestamps.length >= this.config.maxRequests) {
      const resetTime = Math.max(...timestamps) + this.config.windowMs;
      throw new RateLimitError('Rate limit exceeded. Please try again later.');
    }
    
    // Add current request timestamp
    timestamps.push(now);
    this.requests.set(key, timestamps);
    
    const resetTime = windowStart + this.config.windowMs;
    const remaining = this.config.maxRequests - timestamps.length;
    
    return {
      count: timestamps.length,
      resetTime,
      remaining,
    };
  }

  reset(key: string): void {
    this.requests.delete(key);
  }

  cleanup(): void {
    const now = Date.now();
    const windowStart = now - this.config.windowMs;
    
    for (const [key, timestamps] of this.requests.entries()) {
      const validTimestamps = timestamps.filter(timestamp => timestamp > windowStart);
      
      if (validTimestamps.length === 0) {
        this.requests.delete(key);
      } else {
        this.requests.set(key, validTimestamps);
      }
    }
  }
}

// Rate limiters for different endpoints
export const rateLimiters = {
  // General API rate limiter: 100 requests per minute
  api: new RateLimiter({
    windowMs: 60 * 1000, // 1 minute
    maxRequests: 100,
  }),
  
  // Upload rate limiter: 10 uploads per minute
  upload: new RateLimiter({
    windowMs: 60 * 1000, // 1 minute
    maxRequests: 10,
  }),
  
  // Synthesis rate limiter: 5 requests per minute
  synthesis: new RateLimiter({
    windowMs: 60 * 1000, // 1 minute
    maxRequests: 5,
  }),
  
  // Auth rate limiter: 5 requests per minute
  auth: new RateLimiter({
    windowMs: 60 * 1000, // 1 minute
    maxRequests: 5,
  }),
};

// Rate limiting middleware
export function withRateLimit(limiter: RateLimiter, keyGenerator: (req: Request) => string) {
  return async (req: Request): Promise<Request> => {
    const key = keyGenerator(req);
    
    try {
      const info = limiter.check(key);
      
      // Add rate limit headers to the request (will be added to response later)
      (req as any).rateLimitInfo = info;
      
      return req;
    } catch (error) {
      if (error instanceof RateLimitError) {
        logger.warn('Rate limit exceeded', { key });
        throw error;
      }
      throw error;
    }
  };
}

// Key generators
export const keyGenerators = {
  byIp: (req: Request): string => {
    const forwarded = req.headers.get('x-forwarded-for');
    const ip = forwarded?.split(',')[0] || 'unknown';
    return `ip:${ip}`;
  },
  
  byUser: (req: Request): string => {
    const authHeader = req.headers.get('authorization');
    if (!authHeader) {
      return byIp(req);
    }
    
    try {
      const token = authHeader.replace('Bearer ', '');
      // Decode JWT to get user ID (simplified)
      // In production, use proper JWT decoding
      return `user:${token.substring(0, 10)}`;
    } catch {
      return byIp(req);
    }
  },
};

// Cleanup old rate limit data periodically
setInterval(() => {
  Object.values(rateLimiters).forEach(limiter => limiter.cleanup());
}, 5 * 60 * 1000); // Every 5 minutes
