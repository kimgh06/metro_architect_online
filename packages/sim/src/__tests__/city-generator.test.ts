import { describe, it, expect } from 'vitest';
import { CityGenerator } from '../city/city-generator';
import { loadRuleset } from '../core/constants';

describe('CityGenerator', () => {
  const ruleset = loadRuleset();

  it('should generate identical city for same seed', () => {
    const city1 = CityGenerator.generate(42, ruleset);
    const city2 = CityGenerator.generate(42, ruleset);

    expect(city1.length).toBe(city2.length);
    for (let y = 0; y < city1.length; y++) {
      for (let x = 0; x < city1[0].length; x++) {
        expect(city1[y][x].zone).toBe(city2[y][x].zone);
        expect(city1[y][x].population).toBe(city2[y][x].population);
      }
    }
  });

  it('should generate different city for different seed', () => {
    const city1 = CityGenerator.generate(42, ruleset);
    const city2 = CityGenerator.generate(43, ruleset);

    let differences = 0;
    for (let y = 0; y < city1.length; y++) {
      for (let x = 0; x < city1[0].length; x++) {
        if (city1[y][x].zone !== city2[y][x].zone) differences++;
      }
    }
    expect(differences).toBeGreaterThan(0);
  });

  it('should have correct dimensions', () => {
    const city = CityGenerator.generate(42, ruleset);
    expect(city.length).toBe(ruleset.city.defaultHeight);
    expect(city[0].length).toBe(ruleset.city.defaultWidth);
  });

  it('should respect zone ratios approximately', () => {
    const city = CityGenerator.generate(42, ruleset);
    const total = ruleset.city.defaultWidth * ruleset.city.defaultHeight;
    let rCount = 0, cCount = 0, iCount = 0;

    for (const row of city) {
      for (const cell of row) {
        if (cell.zone === 'R') rCount++;
        else if (cell.zone === 'C') cCount++;
        else if (cell.zone === 'I') iCount++;
      }
    }

    const expectedR = Math.trunc((total * ruleset.city.residentialRatio) / 1000);
    const expectedC = Math.trunc((total * ruleset.city.commercialRatio) / 1000);
    const expectedI = Math.trunc((total * ruleset.city.industrialRatio) / 1000);

    expect(rCount).toBe(expectedR);
    expect(cCount).toBe(expectedC);
    expect(iCount).toBe(expectedI);
  });

  it('only R zones should have population', () => {
    const city = CityGenerator.generate(42, ruleset);
    for (const row of city) {
      for (const cell of row) {
        if (cell.zone !== 'R') {
          expect(cell.population).toBe(0);
        } else {
          expect(cell.population).toBeGreaterThan(0);
        }
      }
    }
  });
});
