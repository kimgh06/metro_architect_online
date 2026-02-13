import { PRNG } from '../core/prng';
import type { SimulationState, Passenger, Ruleset } from '../core/types';
import { ODMatrix } from './od-matrix';

/**
 * Manages passenger demand generation and station assignment.
 * Each tick, new passengers are generated based on OD matrix weights.
 * Passengers are assigned to the nearest station to their origin.
 */
export class DemandModel {
  private odMatrix: ODMatrix;

  constructor(odMatrix: ODMatrix) {
    this.odMatrix = odMatrix;
  }

  /**
   * Generate new passengers for this tick.
   * Uses PRNG for determinism.
   * Returns passengers grouped by origin station ID.
   */
  generateDemand(
    state: SimulationState,
    rng: PRNG,
    ruleset: Ruleset,
  ): Map<string, Passenger[]> {
    const newPassengers = new Map<string, Passenger[]>();

    if (this.odMatrix.entries.length === 0) return newPassengers;

    const stationList = Object.values(state.stations);
    if (stationList.length === 0) return newPassengers;

    // Determine how many passengers to generate this tick
    const baseCount = ruleset.demand.baseGenerationRate;
    const count = Math.max(1, Math.trunc(baseCount * stationList.length / 10));

    for (let i = 0; i < count; i++) {
      // Pick a random OD entry weighted by demand
      const entryIdx = rng.range(0, this.odMatrix.entries.length - 1);
      const entry = this.odMatrix.entries[entryIdx];

      // Find nearest station to origin
      const originStation = this.findNearestStation(
        entry.originX, entry.originY, stationList,
      );
      // Find nearest station to destination
      const destStation = this.findNearestStation(
        entry.destX, entry.destY, stationList,
      );

      if (!originStation || !destStation) continue;
      if (originStation.id === destStation.id) continue;

      const passengers = newPassengers.get(originStation.id) || [];
      passengers.push({
        originStationId: originStation.id,
        destStationId: destStation.id,
        waitingSince: state.tick,
      });
      newPassengers.set(originStation.id, passengers);
    }

    return newPassengers;
  }

  private findNearestStation(
    x: number, y: number,
    stations: { id: string; pos: { x: number; y: number } }[],
  ) {
    let best = stations[0];
    let bestDist = Math.abs(x - best.pos.x) + Math.abs(y - best.pos.y);
    for (let i = 1; i < stations.length; i++) {
      const d = Math.abs(x - stations[i].pos.x) + Math.abs(y - stations[i].pos.y);
      if (d < bestDist) {
        bestDist = d;
        best = stations[i];
      }
    }
    return best;
  }
}
