import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { LruCache } from '../utils/lruCache.ts';

describe('LruCache', () => {
    it('stores and retrieves values up to maxSize', () => {
        const cache = new LruCache<string, number>(2);
        cache.set('a', 1);
        cache.set('b', 2);

        assert.equal(cache.size, 2);
        assert.equal(cache.get('a'), 1);
        assert.equal(cache.get('b'), 2);
    });

    it('evicts the least recently used entry when capacity is exceeded', () => {
        const cache = new LruCache<string, number>(2);
        cache.set('a', 1);
        cache.set('b', 2);
        // Promote 'a' so 'b' becomes the oldest entry.
        assert.equal(cache.get('a'), 1);
        cache.set('c', 3);

        assert.equal(cache.has('a'), true);
        assert.equal(cache.has('b'), false);
        assert.equal(cache.has('c'), true);
        assert.equal(cache.size, 2);
    });

    it('updates existing keys without growing size', () => {
        const cache = new LruCache<string, string>(2);
        cache.set('k', 'v1');
        cache.set('k', 'v2');

        assert.equal(cache.size, 1);
        assert.equal(cache.get('k'), 'v2');
    });

    it('clears and deletes entries correctly', () => {
        const cache = new LruCache<string, number>(3);
        cache.set('x', 10);
        cache.set('y', 20);
        assert.equal(cache.delete('x'), true);
        assert.equal(cache.get('x'), undefined);
        cache.clear();
        assert.equal(cache.size, 0);
    });

    it('throws when maxSize is less than 1', () => {
        assert.throws(() => new LruCache<string, number>(0));
    });
});
