import { describe, it, expect } from 'vitest';
import { PRNG } from '../core/prng';

describe('PRNG (Mulberry32)', () => {
  it('should produce identical sequence for same seed', () => {
    const a = new PRNG(42);
    const b = new PRNG(42);

    for (let i = 0; i < 100; i++) {
      expect(a.nextInt()).toBe(b.nextInt());
    }
  });

  it('should produce different sequences for different seeds', () => {
    const a = new PRNG(42);
    const b = new PRNG(43);

    let same = 0;
    for (let i = 0; i < 100; i++) {
      if (a.nextInt() === b.nextInt()) same++;
    }
    // Extremely unlikely to have many collisions
    expect(same).toBeLessThan(5);
  });

  it('range should return values within bounds', () => {
    const rng = new PRNG(123);
    for (let i = 0; i < 1000; i++) {
      const val = rng.range(5, 15);
      expect(val).toBeGreaterThanOrEqual(5);
      expect(val).toBeLessThanOrEqual(15);
    }
  });

  it('permille should return values in [0, 1000]', () => {
    const rng = new PRNG(456);
    for (let i = 0; i < 1000; i++) {
      const val = rng.permille();
      expect(val).toBeGreaterThanOrEqual(0);
      expect(val).toBeLessThanOrEqual(1000);
    }
  });

  it('shuffle should be deterministic', () => {
    const a = new PRNG(99);
    const b = new PRNG(99);
    const arr1 = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
    const arr2 = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
    a.shuffle(arr1);
    b.shuffle(arr2);
    expect(arr1).toEqual(arr2);
  });
});
