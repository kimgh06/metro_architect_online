import type { Cell, SimulationState } from '../core/types';
import { isOriginZone, isDestinationZone } from '../city/zone';

export interface ODEntry {
  originX: number;
  originY: number;
  destX: number;
  destY: number;
  weight: number; // integer, higher = more demand
}

/**
 * Builds a static OD (Origin-Destination) matrix from the city grid.
 * R cells generate demand toward C/I cells.
 * Weight is inversely proportional to Manhattan distance (closer = more demand).
 */
export class ODMatrix {
  entries: ODEntry[] = [];

  static build(city: Cell[][]): ODMatrix {
    const matrix = new ODMatrix();
    const h = city.length;
    const w = city[0].length;

    const origins: Cell[] = [];
    const destinations: Cell[] = [];

    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const cell = city[y][x];
        if (isOriginZone(cell.zone)) origins.push(cell);
        if (isDestinationZone(cell.zone)) destinations.push(cell);
      }
    }

    for (const o of origins) {
      for (const d of destinations) {
        const dist = Math.abs(o.pos.x - d.pos.x) + Math.abs(o.pos.y - d.pos.y);
        if (dist === 0) continue;
        // Inverse distance weight: closer destinations get more demand
        // Scale by population; clamp minimum to 1
        const weight = Math.max(1, Math.trunc((o.population * 100) / (dist * 10)));
        matrix.entries.push({
          originX: o.pos.x,
          originY: o.pos.y,
          destX: d.pos.x,
          destY: d.pos.y,
          weight,
        });
      }
    }

    return matrix;
  }

  /** Total weight of all OD pairs */
  totalWeight(): number {
    let sum = 0;
    for (const e of this.entries) sum += e.weight;
    return sum;
  }
}
