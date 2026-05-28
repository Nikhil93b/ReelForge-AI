import { logger } from './logger';

interface CacheEntry<T> {
  value: T;
  expiresAt: number;
}

export class Cache {
  private cache: Map<string, CacheEntry<any>> = new Map();
  private defaultTTL: number;

  constructor(defaultTTL: number = 5 * 60 * 1000) { // 5 minutes default
    this.defaultTTL = defaultTTL;
  }

  set<T>(key: string, value: T, ttl?: number): void {
    const expiresAt = Date.now() + (ttl || this.defaultTTL);
    this.cache.set(key, { value, expiresAt });
  }

  get<T>(key: string): T | null {
    const entry = this.cache.get(key);
    
    if (!entry) {
      return null;
    }
    
    if (Date.now() > entry.expiresAt) {
      this.cache.delete(key);
      return null;
    }
    
    return entry.value as T;
  }

  has(key: string): boolean {
    return this.get(key) !== null;
  }

  delete(key: string): void {
    this.cache.delete(key);
  }

  clear(): void {
    this.cache.clear();
  }

  cleanup(): void {
    const now = Date.now();
    for (const [key, entry] of this.cache.entries()) {
      if (now > entry.expiresAt) {
        this.cache.delete(key);
      }
    }
  }

  size(): number {
    return this.cache.size;
  }
}

// Global cache instances
export const caches = {
  // User data cache: 10 minute TTL
  user: new Cache(10 * 60 * 1000),
  
  // Project data cache: 5 minute TTL
  project: new Cache(5 * 60 * 1000),
  
  // Credit balance cache: 1 minute TTL
  credits: new Cache(1 * 60 * 1000),
  
  // API response cache: 2 minute TTL
  api: new Cache(2 * 60 * 1000),
};

// Cache key generators
export const cacheKeys = {
  user: (userId: string) => `user:${userId}`,
  project: (projectId: string) => `project:${projectId}`,
  userProjects: (userId: string) => `user:${userId}:projects`,
  userCredits: (userId: string) => `user:${userId}:credits`,
};

// Cleanup expired cache entries periodically
setInterval(() => {
  Object.values(caches).forEach(cache => cache.cleanup());
}, 5 * 60 * 1000); // Every 5 minutes

// Cache decorator for functions
// Note: This decorator is a placeholder and not currently used
// To use this, you would need to implement proper method binding
export function cached<T extends (...args: any[]) => Promise<any>>(
  cache: Cache,
  keyGenerator: (...args: Parameters<T>) => string,
  ttl?: number
) {
  return async function (this: any, ...args: Parameters<T>): Promise<ReturnType<T>> {
    const key = keyGenerator(...args);
    
    // Check cache
    const cached = cache.get(key);
    if (cached !== null) {
      logger.debug('Cache hit', { key });
      return cached;
    }
    
    logger.debug('Cache miss', { key });
    
    // Note: To properly implement this decorator, you would need to:
    // 1. Store the original function reference
    // 2. Call the original function here instead of this[key]
    // This is a placeholder for future implementation
    
    // Placeholder - in real usage, call the actual function
    // const result = await originalFunction.apply(this, args);
    // cache.set(key, result, ttl);
    // return result;
    
    throw new Error('Cached decorator not implemented - use cache.get/set directly');
  };
}
