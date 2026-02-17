import { PRNG } from '../core/prng';
import type { SimulationState, Passenger, Ruleset } from '../core/types';
import { ODMatrix, type ODEntry } from './od-matrix';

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
   * Select a weighted random OD entry based on demand weights.
   * Uses cumulative distribution for weighted selection.
   */
  private selectWeightedODEntry(rng: PRNG): ODEntry {
    const totalWeight = this.odMatrix.totalWeight();
    if (totalWeight === 0) {
      // Fallback to uniform selection if no weights
      return this.odMatrix.entries[rng.range(0, this.odMatrix.entries.length - 1)];
    }

    const rand = rng.range(0, totalWeight - 1);
    let cumulative = 0;

    for (const entry of this.odMatrix.entries) {
      cumulative += entry.weight;
      if (rand < cumulative) {
        return entry;
      }
    }

    // Fallback (should never happen)
    return this.odMatrix.entries[this.odMatrix.entries.length - 1];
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

    const baseCount = ruleset.demand.baseGenerationRate;
    const tickInTurn = state.tick % ruleset.ticksPerTurn;

    // Time-of-day multiplier (rush hour system)
    let timeMultiplier = 1000; // 1.0x default (permille scale)
    const isMorningRush = tickInTurn >= ruleset.demand.morningPeakStart &&
                          tickInTurn < ruleset.demand.morningPeakEnd;
    const isEveningRush = tickInTurn >= ruleset.demand.eveningPeakStart &&
                          tickInTurn < ruleset.demand.eveningPeakEnd;

    if (isMorningRush || isEveningRush) {
      timeMultiplier = ruleset.demand.peakMultiplier; // 2000 = 2.0x
    }

    // Congestion feedback multiplier
    let totalCongestion = 0;
    for (const station of stationList) {
      const congestion = Math.min(1000,
        Math.trunc((station.waitingPassengers * 1000) / station.capacity)
      );
      totalCongestion += congestion;
    }
    const avgCongestion = stationList.length > 0
      ? Math.trunc(totalCongestion / stationList.length)
      : 0;

    let congestionMultiplier = 1000; // 1.0x default
    if (avgCongestion > ruleset.demand.congestionThreshold) {
      congestionMultiplier = ruleset.demand.congestionDemandPenalty; // 500 = 0.5x
    }

    // Trust-based demand scaling
    const trustRange = ruleset.demand.trustMultiplierMax - ruleset.demand.trustMultiplierMin;
    const trustMultiplier = ruleset.demand.trustMultiplierMin +
      Math.trunc(state.trust * trustRange / 1000);

    // Determine how many passengers to generate this tick (combine all multipliers)
    const count = Math.max(1, Math.trunc(
      baseCount * stationList.length *
      timeMultiplier * congestionMultiplier * trustMultiplier /
      10 / 1000 / 1000 / 1000
    ));

    // Log demand modifiers every 100 ticks for debugging
    if (state.tick % 100 === 0 && count > 0) {
      console.log(
        `[Demand] tick:${state.tick} count:${count} ` +
        `time:${(timeMultiplier / 1000).toFixed(1)}x ` +
        `congestion:${(congestionMultiplier / 1000).toFixed(1)}x ` +
        `trust:${(trustMultiplier / 1000).toFixed(2)}x ` +
        `(rush:${isMorningRush ? 'MORNING' : isEveningRush ? 'EVENING' : 'OFF'})`
      );
    }

    for (let i = 0; i < count; i++) {
      // Pick a weighted random OD entry based on population and distance
      const entry = this.selectWeightedODEntry(rng);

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
