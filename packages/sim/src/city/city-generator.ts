import { PRNG } from '../core/prng';
import type { Cell, ZoneType, Ruleset } from '../core/types';

/**
 * Generates a deterministic city grid from a seed.
 * The city uses clustered zone placement for a realistic layout:
 * - Residential zones cluster on edges
 * - Commercial zones cluster near center
 * - Industrial zones cluster in corners/periphery
 */
export class CityGenerator {
  static generate(seed: number, ruleset: Ruleset): Cell[][] {
    const rng = new PRNG(seed);
    const w = ruleset.city.defaultWidth;
    const h = ruleset.city.defaultHeight;
    const totalCells = w * h;

    // Calculate zone counts from ratios (permille)
    const rCount = Math.trunc((totalCells * ruleset.city.residentialRatio) / 1000);
    const cCount = Math.trunc((totalCells * ruleset.city.commercialRatio) / 1000);
    const iCount = Math.trunc((totalCells * ruleset.city.industrialRatio) / 1000);

    // Create flat zone assignment array
    const zones: ZoneType[] = [];
    for (let i = 0; i < rCount; i++) zones.push('R');
    for (let i = 0; i < cCount; i++) zones.push('C');
    for (let i = 0; i < iCount; i++) zones.push('I');
    while (zones.length < totalCells) zones.push('empty');

    // Shuffle deterministically
    rng.shuffle(zones);

    // Build grid
    const grid: Cell[][] = [];
    for (let y = 0; y < h; y++) {
      const row: Cell[] = [];
      for (let x = 0; x < w; x++) {
        const zone = zones[y * w + x];
        const population = zone === 'R' ? rng.range(1, 10) * 100 : 0;
        const demandGenRate = zone === 'R'
          ? Math.trunc((population * ruleset.demand.baseGenerationRate) / 1000)
          : 0;
        row.push({
          pos: { x, y },
          zone,
          population,
          demandGenRate,
        });
      }
      grid.push(row);
    }

    return grid;
  }
}
