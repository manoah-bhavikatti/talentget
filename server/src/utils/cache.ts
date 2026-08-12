import Redis from 'ioredis';

// Redis configuration for distributed caching - only connect if host is provided
const isRedisConfigured = !!process.env.REDIS_HOST;

const redis = isRedisConfigured ? new Redis({
  host: process.env.REDIS_HOST,
  port: parseInt(process.env.REDIS_PORT || '6379'),
  password: process.env.REDIS_PASSWORD,
  db: parseInt(process.env.REDIS_DB || '0'),
  maxRetriesPerRequest: 1, // Fail fast
  lazyConnect: true,
  connectTimeout: 2000,   // Wait max 2s
  keepAlive: 30000,
  family: 4,
  keyPrefix: 'campus_connect:',
}) : null;

// Connection monitoring
if (redis) {
  redis.on('connect', () => {
    console.log('✅ Redis connected successfully');
  });

  redis.on('error', (err) => {
    console.error('❌ Redis connection error:', err);
  });

  redis.on('close', () => {
    console.log('🔌 Redis connection closed');
  });

  redis.on('reconnecting', () => {
    console.log('🔄 Redis reconnecting...');
  });
}

export const cacheService = {
  // Get cached value
  get: async <T>(key: string): Promise<T | null> => {
    if (!redis) return null;
    try {
      const value = await redis.get(key);
      return value ? JSON.parse(value) : null;
    } catch (error) {
      console.error('Cache get error:', error);
      return null;
    }
  },

  // Set cached value with optional TTL
  set: async <T>(key: string, value: T, ttlSeconds?: number): Promise<boolean> => {
    if (!redis) return false;
    try {
      const serialized = JSON.stringify(value);
      if (ttlSeconds) {
        await redis.setex(key, ttlSeconds, serialized);
      } else {
        await redis.set(key, serialized);
      }
      return true;
    } catch (error) {
      console.error('Cache set error:', error);
      return false;
    }
  },

  // Delete specific key
  del: async (key: string): Promise<boolean> => {
    if (!redis) return false;
    try {
      const result = await redis.del(key);
      return result > 0;
    } catch (error) {
      console.error('Cache delete error:', error);
      return false;
    }
  },

  // Invalidate keys matching pattern
  invalidatePattern: async (pattern: string): Promise<number> => {
    if (!redis) return 0;
    try {
      const keys = await redis.keys(`${pattern}*`);
      if (keys.length === 0) return 0;
      const result = await redis.del(...keys);
      console.log(`Invalidated ${result} cache keys matching pattern: ${pattern}*`);
      return result;
    } catch (error) {
      console.error('Cache invalidate pattern error:', error);
      return 0;
    }
  },

  // Check if key exists
  exists: async (key: string): Promise<boolean> => {
    if (!redis) return false;
    try {
      const result = await redis.exists(key);
      return result === 1;
    } catch (error) {
      console.error('Cache exists error:', error);
      return false;
    }
  },

  // Get TTL for key
  ttl: async (key: string): Promise<number> => {
    if (!redis) return -1;
    try {
      return await redis.ttl(key);
    } catch (error) {
      console.error('Cache TTL error:', error);
      return -1;
    }
  },

  // Increment counter
  incr: async (key: string, amount: number = 1): Promise<number> => {
    if (!redis) return 0;
    try {
      return await redis.incrby(key, amount);
    } catch (error) {
      console.error('Cache increment error:', error);
      return 0;
    }
  },

  // Get multiple keys
  mget: async <T>(keys: string[]): Promise<(T | null)[]> => {
    if (!redis) return new Array(keys.length).fill(null);
    try {
      const values = await redis.mget(...keys);
      return values.map(value => value ? JSON.parse(value) : null);
    } catch (error) {
      console.error('Cache mget error:', error);
      return new Array(keys.length).fill(null);
    }
  },

  // Set multiple keys
  mset: async <T>(keyValuePairs: Record<string, T>, ttlSeconds?: number): Promise<boolean> => {
    if (!redis) return false;
    try {
      const pipeline = redis.pipeline();

      Object.entries(keyValuePairs).forEach(([key, value]) => {
        const serialized = JSON.stringify(value);
        if (ttlSeconds) {
          pipeline.setex(key, ttlSeconds, serialized);
        } else {
          pipeline.set(key, serialized);
        }
      });

      await pipeline.exec();
      return true;
    } catch (error) {
      console.error('Cache mset error:', error);
      return false;
    }
  },

  // Get cache statistics
  getStats: async (): Promise<any> => {
    if (!redis) return { connected: false, memory: null, keyspace: null };
    try {
      const info = await redis.info('memory');
      const keyspace = await redis.info('keyspace');
      return {
        memory: info,
        keyspace: keyspace,
        connected: redis.status === 'ready'
      };
    } catch (error) {
      console.error('Cache stats error:', error);
      return null;
    }
  }
};

// DB-01: LRU-capped in-memory cache to prevent unbounded memory growth
class MemoryCache {
  private cache = new Map<string, { value: any; expiry: number }>();
  private maxEntries: number;

  constructor(maxEntries: number = 1000) {
    this.maxEntries = maxEntries;
  }

  set(key: string, value: any, ttlSeconds?: number) {
    // LRU eviction: if at capacity, delete the oldest entry (first inserted)
    if (this.cache.size >= this.maxEntries && !this.cache.has(key)) {
      const oldestKey = this.cache.keys().next().value;
      if (oldestKey) this.cache.delete(oldestKey);
    }
    const expiry = ttlSeconds ? Date.now() + ttlSeconds * 1000 : 0;
    // Delete and re-set to move to end of Map (most recently used)
    this.cache.delete(key);
    this.cache.set(key, { value, expiry });
  }

  get(key: string) {
    const item = this.cache.get(key);
    if (!item) return null;
    if (item.expiry && item.expiry < Date.now()) {
      this.cache.delete(key);
      return null;
    }
    // Move to end of Map (most recently used)
    this.cache.delete(key);
    this.cache.set(key, item);
    return item.value;
  }

  del(key: string) {
    return this.cache.delete(key);
  }

  clear() {
    this.cache.clear();
  }
}

const memoryCache = new MemoryCache();

// Hybrid cache service with fallback
export const hybridCache = {
  get: async <T>(key: string): Promise<T | null> => {
    try {
      // Try Redis first
      const redisValue = await cacheService.get<T>(key);
      if (redisValue !== null) return redisValue;

      // Fallback to memory cache
      return memoryCache.get(key);
    } catch (error) {
      console.error('Hybrid cache get error:', error);
      return memoryCache.get(key);
    }
  },

  set: async <T>(key: string, value: T, ttlSeconds?: number): Promise<boolean> => {
    try {
      // Set in both Redis and memory
      const redisResult = await cacheService.set(key, value, ttlSeconds);
      memoryCache.set(key, value, ttlSeconds);
      return redisResult;
    } catch (error) {
      console.error('Hybrid cache set error:', error);
      memoryCache.set(key, value, ttlSeconds);
      return true;
    }
  },

  del: async (key: string): Promise<boolean> => {
    try {
      const redisResult = await cacheService.del(key);
      memoryCache.del(key);
      return redisResult;
    } catch (error) {
      console.error('Hybrid cache delete error:', error);
      memoryCache.del(key);
      return true;
    }
  }
};

export default redis;
