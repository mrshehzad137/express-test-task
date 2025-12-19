import { CacheStats } from '../types';

interface CacheEntry<T> {
  value: T;
  expiry: number;
}

export class LRUCache<T> {
  private cache: Map<string, CacheEntry<T>>;
  private readonly ttlMs: number;
  private readonly maxCapacity: number;
  
  // Stats
  private hits: number = 0;
  private misses: number = 0;
  private totalResponseTime: number = 0;
  private requestCount: number = 0;
  private intervalId: NodeJS.Timeout;

  constructor(ttlSeconds: number = 60, maxCapacity: number = 1000) {
    this.cache = new Map();
    this.ttlMs = ttlSeconds * 1000;
    this.maxCapacity = maxCapacity;

    // Background task to clear stale entries (Requirement 2)
    this.intervalId = setInterval(() => this.cleanup(), 10000); // Check every 10s
  }

  public dispose() {
    clearInterval(this.intervalId);
  }

  public get(key: string): T | undefined {
    const entry = this.cache.get(key);
    
    // Check if exists and not expired
    if (entry && Date.now() < entry.expiry) {
      // Refresh LRU order (delete and re-add)
      this.cache.delete(key);
      this.cache.set(key, entry);
      this.hits++;
      return entry.value;
    }

    if (entry) {
      // Expired
      this.cache.delete(key);
    }
    
    this.misses++;
    return undefined;
  }

  public set(key: string, value: T): void {
    // Optimization: Ensure cache is updated only if necessary (Req 4 implied logic here too?)
    // "Update with new user data only if the data is not already cached" - handled by controller mostly, 
    // but here we just overwrite or set.
    
    if (this.cache.has(key)) {
      this.cache.delete(key);
    } else if (this.cache.size >= this.maxCapacity) {
      // Evict least recently used (first item in Map)
      const firstKey = this.cache.keys().next().value;
      if (firstKey) this.cache.delete(firstKey);
    }

    this.cache.set(key, {
      value,
      expiry: Date.now() + this.ttlMs
    });
  }

  public has(key: string): boolean {
    const entry = this.cache.get(key);
    if (!entry) return false;
    if (Date.now() > entry.expiry) {
      this.cache.delete(key);
      return false;
    }
    return true;
  }

  public clear(): void {
    this.cache.clear();
    this.hits = 0;
    this.misses = 0;
    this.totalResponseTime = 0;
    this.requestCount = 0;
  }

  private cleanup(): void {
    const now = Date.now();
    for (const [key, entry] of this.cache.entries()) {
      if (now > entry.expiry) {
        this.cache.delete(key);
      }
    }
  }

  public recordResponseTime(ms: number) {
    this.totalResponseTime += ms;
    this.requestCount++;
  }

  public getStats(): CacheStats {
    return {
      size: this.cache.size,
      hits: this.hits,
      misses: this.misses,
      avgResponseTimeMs: this.requestCount > 0 ? this.totalResponseTime / this.requestCount : 0
    };
  }
}
