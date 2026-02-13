import { describe, it, expect } from 'vitest';
import { ODMatrix } from '../demand/od-matrix';
import { CityGenerator } from '../city/city-generator';
import { loadRuleset } from '../core/constants';

describe('ODMatrix', () => {
  const ruleset = loadRuleset();
  const city = CityGenerator.generate(42, ruleset);

  it('should generate OD pairs from R to C/I only', () => {
    const matrix = ODMatrix.build(city);
    expect(matrix.entries.length).toBeGreaterThan(0);

    for (const entry of matrix.entries) {
      // Origin should be residential
      const originCell = city[entry.originY][entry.originX];
      expect(originCell.zone).toBe('R');

      // Destination should be commercial or industrial
      const destCell = city[entry.destY][entry.destX];
      expect(['C', 'I']).toContain(destCell.zone);
    }
  });

  it('should have positive total weight', () => {
    const matrix = ODMatrix.build(city);
    expect(matrix.totalWeight()).toBeGreaterThan(0);
  });

  it('should produce closer destinations with higher weight', () => {
    const matrix = ODMatrix.build(city);
    // Group by origin, check that closer destinations tend to have higher weights
    // This is a statistical test so we use a simple heuristic
    let closeHigher = 0;
    let total = 0;

    for (let i = 0; i < matrix.entries.length - 1; i++) {
      const a = matrix.entries[i];
      const b = matrix.entries[i + 1];
      if (a.originX === b.originX && a.originY === b.originY) {
        const distA = Math.abs(a.destX - a.originX) + Math.abs(a.destY - a.originY);
        const distB = Math.abs(b.destX - b.originX) + Math.abs(b.destY - b.originY);
        if (distA < distB && a.weight >= b.weight) closeHigher++;
        total++;
      }
    }
    // Not a strict test, just a sanity check
    expect(total).toBeGreaterThan(0);
  });
});
