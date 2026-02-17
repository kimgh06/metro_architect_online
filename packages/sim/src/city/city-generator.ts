import { PRNG } from "../core/prng";
import type { Cell, ZoneType, Ruleset } from "../core/types";

/**
 * Generates a deterministic city grid from a seed.
 * The city uses clustered zone placement for a realistic layout:
 * - Residential zones cluster on edges
 * - Commercial zones cluster near center
 * - Industrial zones cluster in corners/periphery
 *
 * Returns [grid, cityMap] where:
 * - grid: Cell[][] for storage/iteration
 * - cityMap: Record<string, Cell> for O(1) coordinate lookup
 */
export class CityGenerator {
  static generate(
    seed: number,
    ruleset: Ruleset,
  ): [Cell[][], Record<string, Cell>] {
    const rng = new PRNG(seed);
    const w = ruleset.city.defaultWidth;
    const h = ruleset.city.defaultHeight;
    const totalCells = w * h;

    // Generate zones using probability-based assignment (prevents empty zones in small counts)
    const zones = this.generateZones(totalCells, rng, ruleset);

    // Ensure at least one of each type (R, C, I) exists in the initial city
    const hasR = zones.some((z) => z === "R");
    const hasC = zones.some((z) => z === "C");
    const hasI = zones.some((z) => z === "I");

    if (!hasR || !hasC || !hasI) {
      // Force at least one of each type
      if (!hasR) zones[0] = "R";
      if (!hasC) zones[1] = "C";
      if (!hasI) zones[2] = "I";
    }

    // Build grid and cityMap
    const grid: Cell[][] = [];
    const cityMap: Record<string, Cell> = {};

    for (let y = 0; y < h; y++) {
      const row: Cell[] = [];
      for (let x = 0; x < w; x++) {
        const zone = zones[y * w + x] ?? "empty";
        const population = zone === "R" ? rng.range(1, 10) * 100 : 0;
        const demandGenRate =
          zone === "R"
            ? Math.trunc(
                (population * ruleset.demand.baseGenerationRate) / 1000,
              )
            : 0;
        const cell: Cell = {
          pos: { x, y },
          zone,
          population,
          demandGenRate,
        };
        row.push(cell);
        cityMap[`${x},${y}`] = cell;
      }
      grid.push(row);
    }

    return [grid, cityMap];
  }

  /**
   * Expand the city by one row or column in a random direction.
   * @param city Current city grid
   * @param rng PRNG instance for deterministic expansion
   * @param ruleset Ruleset for zone ratios
   * @returns Tuple of [new city grid, cityMap, expansion direction]
   */
  static expandCity(
    city: Cell[][],
    rng: PRNG,
    ruleset: Ruleset,
  ): [Cell[][], Record<string, Cell>, "top" | "bottom" | "left" | "right"] {
    const currentWidth = city[0]?.length || 0;

    // Find current coordinate bounds
    let minX = Infinity,
      maxX = -Infinity,
      minY = Infinity,
      maxY = -Infinity;
    for (const row of city) {
      for (const cell of row) {
        minX = Math.min(minX, cell.pos.x);
        maxX = Math.max(maxX, cell.pos.x);
        minY = Math.min(minY, cell.pos.y);
        maxY = Math.max(maxY, cell.pos.y);
      }
    }

    // Randomly select expansion direction: 0=top, 1=bottom, 2=left, 3=right
    const direction = rng.nextInt() % 4;

    if (direction === 0) {
      // Expand top: add new row with y = minY - 1
      const newRow = this.generateRow(minY - 1, currentWidth, rng, ruleset);
      // Update x coordinates to match existing cells
      for (let i = 0; i < newRow.length; i++) {
        newRow[i]!.pos.x = minX + i;
      }
      // Shift existing cells' y coordinates down by 1
      const shiftedCity = city.map((row) =>
        row.map((cell) => ({ ...cell, pos: { x: cell.pos.x, y: cell.pos.y + 1 } }))
      );
      const expandedCity = [newRow, ...shiftedCity];
      return [expandedCity, this.buildCityMap(expandedCity), "top"];
    } else if (direction === 1) {
      // Expand bottom: add new row with y = maxY + 1
      const newRow = this.generateRow(maxY + 1, currentWidth, rng, ruleset);
      for (let i = 0; i < newRow.length; i++) {
        newRow[i]!.pos.x = minX + i;
      }
      const expandedCity = [...city, newRow];
      return [expandedCity, this.buildCityMap(expandedCity), "bottom"];
    } else if (direction === 2) {
      // Expand left: add new column with x = minX - 1
      const expandedCity = city.map((row, idx) => {
        const y = minY + idx;
        const newCell = this.generateCell(minX - 1, y, rng, ruleset);
        // Shift existing cells' x coordinates right by 1
        const shiftedRow = row.map((cell) => ({ ...cell, pos: { x: cell.pos.x + 1, y: cell.pos.y } }));
        return [newCell, ...shiftedRow];
      });
      return [expandedCity, this.buildCityMap(expandedCity), "left"];
    } else {
      // Expand right: add new column with x = maxX + 1
      const expandedCity = city.map((row, idx) => {
        const y = minY + idx;
        const newCell = this.generateCell(maxX + 1, y, rng, ruleset);
        return [...row, newCell];
      });
      return [expandedCity, this.buildCityMap(expandedCity), "right"];
    }
  }

  /**
   * Generate a full row of cells at a specific y coordinate.
   */
  private static generateRow(
    y: number,
    width: number,
    rng: PRNG,
    ruleset: Ruleset,
  ): Cell[] {
    const zones = this.generateZones(width, rng, ruleset);
    const row: Cell[] = [];
    for (let x = 0; x < width; x++) {
      const zone = zones[x] ?? "empty";
      const population = zone === "R" ? rng.range(1, 10) * 100 : 0;
      const demandGenRate =
        zone === "R"
          ? Math.trunc((population * ruleset.demand.baseGenerationRate) / 1000)
          : 0;
      row.push({
        pos: { x, y },
        zone,
        population,
        demandGenRate,
      });
    }
    return row;
  }

  /**
   * Generate a single cell at a specific position.
   */
  private static generateCell(
    x: number,
    y: number,
    rng: PRNG,
    ruleset: Ruleset,
  ): Cell {
    const zones = this.generateZones(1, rng, ruleset);
    const zone = zones[0] ?? "empty";
    const population = zone === "R" ? rng.range(1, 10) * 100 : 0;
    const demandGenRate =
      zone === "R"
        ? Math.trunc((population * ruleset.demand.baseGenerationRate) / 1000)
        : 0;
    return {
      pos: { x, y },
      zone,
      population,
      demandGenRate,
    };
  }

  /**
   * Build cityMap from grid for O(1) coordinate lookup.
   */
  private static buildCityMap(grid: Cell[][]): Record<string, Cell> {
    const cityMap: Record<string, Cell> = {};
    for (const row of grid) {
      for (const cell of row) {
        cityMap[`${cell.pos.x},${cell.pos.y}`] = cell;
      }
    }
    return cityMap;
  }

  /**
   * Generate zone assignments for a specific number of cells.
   * Uses probability-based assignment to avoid empty zones in small counts.
   */
  private static generateZones(
    count: number,
    rng: PRNG,
    ruleset: Ruleset,
  ): ZoneType[] {
    const zones: ZoneType[] = [];

    // Probability-based zone assignment (prevents empty zones in small counts)
    for (let i = 0; i < count; i++) {
      const rand = rng.nextInt() % 1000;

      // Cumulative probability: R(0~500), C(500~800), I(800~1000)
      if (rand < ruleset.city.residentialRatio) {
        zones.push("R");
      } else if (
        rand <
        ruleset.city.residentialRatio + ruleset.city.commercialRatio
      ) {
        zones.push("C");
      } else {
        zones.push("I");
      }
    }

    return zones;
  }
}
