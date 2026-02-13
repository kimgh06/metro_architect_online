/**
 * Mulberry32 - a fast, high-quality 32-bit PRNG.
 * Deterministic: same seed always produces the same sequence.
 */
export class PRNG {
  private state: number;

  constructor(seed: number) {
    this.state = seed | 0;
  }

  /** Returns a deterministic integer in [0, 2^32 - 1] */
  nextInt(): number {
    this.state = (this.state + 0x6d2b79f5) | 0;
    let t = Math.imul(this.state ^ (this.state >>> 15), 1 | this.state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return (t ^ (t >>> 14)) >>> 0;
  }

  /** Returns a deterministic integer in [min, max] inclusive */
  range(min: number, max: number): number {
    const span = max - min + 1;
    return min + (this.nextInt() % span);
  }

  /** Returns a deterministic value in [0, 1000] (permille) */
  permille(): number {
    return this.nextInt() % 1001;
  }

  /** Shuffles an array in place deterministically */
  shuffle<T>(arr: T[]): T[] {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = this.nextInt() % (i + 1);
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  /** Get current internal state (for snapshot/debug) */
  getState(): number {
    return this.state;
  }
}
