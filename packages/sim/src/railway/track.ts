import type { GridPos, Track, SimulationState, Ruleset, ActionResult } from '../core/types';
import { euclideanDistance } from '../core/constants';

export class TrackManager {
  /** Calculate construction cost for a track segment */
  static calculateCost(from: GridPos, to: GridPos, ruleset: Ruleset): number {
    const length = euclideanDistance(from.x, from.y, to.x, to.y);
    return Math.trunc((length * ruleset.economy.railBuildCostPerUnit) / 100);
  }

  /** Calculate total track length in the state */
  static totalLength(state: SimulationState): number {
    let total = 0;
    for (const track of Object.values(state.tracks)) {
      total += track.length;
    }
    return total;
  }

  /** Build a track between two grid positions */
  static build(state: SimulationState, from: GridPos, to: GridPos, ruleset: Ruleset): ActionResult {
    // Validate positions are within city bounds
    if (from.x < 0 || from.x >= state.cityWidth || from.y < 0 || from.y >= state.cityHeight) {
      return { success: false, error: 'Origin out of bounds' };
    }
    if (to.x < 0 || to.x >= state.cityWidth || to.y < 0 || to.y >= state.cityHeight) {
      return { success: false, error: 'Destination out of bounds' };
    }
    if (from.x === to.x && from.y === to.y) {
      return { success: false, error: 'Cannot build track to same position' };
    }

    // Check for duplicate
    for (const t of Object.values(state.tracks)) {
      if ((t.from.x === from.x && t.from.y === from.y && t.to.x === to.x && t.to.y === to.y) ||
          (t.from.x === to.x && t.from.y === to.y && t.to.x === from.x && t.to.y === from.y)) {
        return { success: false, error: 'Track already exists' };
      }
    }

    const cost = TrackManager.calculateCost(from, to, ruleset);
    if (state.economy.funds < cost) {
      return { success: false, error: 'Insufficient funds' };
    }

    const length = euclideanDistance(from.x, from.y, to.x, to.y);
    const id = `track_${state.nextTrackId}`;
    state.nextTrackId++;

    state.tracks[id] = { id, from, to, length };
    state.economy.funds -= cost;

    return { success: true };
  }

  /** Remove a track by ID */
  static remove(state: SimulationState, trackId: string): ActionResult {
    if (!state.tracks[trackId]) {
      return { success: false, error: 'Track not found' };
    }

    // Check if any line uses this track
    for (const line of Object.values(state.lines)) {
      if (line.trackIds.includes(trackId)) {
        return { success: false, error: 'Track in use by a line' };
      }
    }

    delete state.tracks[trackId];
    return { success: true };
  }
}
