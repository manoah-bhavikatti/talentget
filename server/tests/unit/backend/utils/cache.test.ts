import { describe, it, expect, beforeEach, vi } from 'vitest';
import { getFromCache, setInCache, invalidateCache, invalidateCacheKey } from '../../../../src/utils/cache';

describe('Cache Utility', () => {
    beforeEach(() => {
        // Clear all keys before each test
        invalidateCache('');
    });

    it('should store and retrieve a value from cache', () => {
        setInCache('test-key', { data: 'value' });
        const result = getFromCache<{ data: string }>('test-key');
        expect(result).toEqual({ data: 'value' });
    });

    it('should return undefined for a non-existent key', () => {
        const result = getFromCache('missing-key');
        expect(result).toBeUndefined();
    });

    it('should invalidate specific key', () => {
        setInCache('temp', 'data');
        invalidateCacheKey('temp');
        expect(getFromCache('temp')).toBeUndefined();
    });

    it('should invalidate keys by pattern', () => {
        setInCache('user:1:profile', 'A');
        setInCache('user:1:stats', 'B');
        setInCache('user:2:profile', 'C');

        invalidateCache('user:1:');

        expect(getFromCache('user:1:profile')).toBeUndefined();
        expect(getFromCache('user:1:stats')).toBeUndefined();
        expect(getFromCache('user:2:profile')).toBe('C'); // Should remain intact
    });
});
