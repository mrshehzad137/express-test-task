import { LRUCache } from '../../src/utils/LRUCache';

describe('LRUCache', () => {
  let cache: LRUCache<string>;

  beforeEach(() => {
    // 1s TTL, max 3 items
    cache = new LRUCache<string>(1, 3);
  });

  afterEach(() => {
    cache.clear();
    cache.dispose();
  });

  test('should store and retrieve values', () => {
    cache.set('a', 'value-a');
    expect(cache.get('a')).toBe('value-a');
    expect(cache.has('a')).toBe(true);
  });

  test('should return undefined for missing keys', () => {
    expect(cache.get('missing')).toBeUndefined();
    expect(cache.has('missing')).toBe(false);
  });

  test('should evict least recently used item when full', () => {
    cache.set('a', '1');
    cache.set('b', '2');
    cache.set('c', '3'); // Cache full: [a, b, c]
    
    // Access 'a' to make it recently used -> [b, c, a]
    cache.get('a'); 
    
    // Add 'd' -> should evict 'b' (LRU)
    cache.set('d', '4');

    expect(cache.get('b')).toBeUndefined();
    expect(cache.get('a')).toBe('1');
    expect(cache.get('c')).toBe('3');
    expect(cache.get('d')).toBe('4');
  });

  test('should expire items after TTL', async () => {
    cache.set('a', '1');
    expect(cache.get('a')).toBe('1');

    // Wait 1.1s (TTL is 1s)
    await new Promise(resolve => setTimeout(resolve, 1100));

    expect(cache.get('a')).toBeUndefined();
    expect(cache.has('a')).toBe(false);
  });

  test('should track stats correctly', () => {
    cache.set('a', '1');
    cache.get('a'); // Hit
    cache.get('b'); // Miss

    const stats = cache.getStats();
    expect(stats.size).toBe(1);
    expect(stats.hits).toBe(1);
    expect(stats.misses).toBe(1);
  });
});
