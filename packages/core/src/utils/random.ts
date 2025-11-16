/**
 * Seeded random number generator for deterministic rendering
 * Uses a simple Linear Congruential Generator (LCG) algorithm
 */

export class SeededRandom {
  private seed: number;
  private current: number;

  // LCG parameters (same as used in glibc)
  private readonly a = 1103515245;
  private readonly c = 12345;
  private readonly m = 2 ** 31;

  constructor(seed: number) {
    this.seed = seed;
    this.current = seed;
  }

  /**
   * Generate next random number between 0 and 1
   */
  next(): number {
    this.current = (this.a * this.current + this.c) % this.m;
    return this.current / this.m;
  }

  /**
   * Generate random integer between min (inclusive) and max (exclusive)
   */
  nextInt(min: number, max: number): number {
    return Math.floor(this.next() * (max - min)) + min;
  }

  /**
   * Generate random float between min and max
   */
  nextFloat(min: number, max: number): number {
    return this.next() * (max - min) + min;
  }

  /**
   * Reset the generator to initial seed
   */
  reset(): void {
    this.current = this.seed;
  }

  /**
   * Get current seed
   */
  getSeed(): number {
    return this.seed;
  }

  /**
   * Set new seed
   */
  setSeed(seed: number): void {
    this.seed = seed;
    this.current = seed;
  }
}

/**
 * Generate a random seed value
 */
export function generateSeed(): number {
  return Math.floor(Math.random() * Number.MAX_SAFE_INTEGER);
}

/**
 * Create a seeded random number generator
 */
export function createSeededRandom(seed?: number): SeededRandom {
  return new SeededRandom(seed ?? generateSeed());
}
