import type { SimulationState, Ruleset, ActionResult } from '../core/types';
import { TrackManager } from './track';

export class LineManager {
  /** Create a new line connecting stations */
  static create(
    state: SimulationState,
    stationIds: string[],
    name: string,
    color: string,
    ruleset: Ruleset,
  ): ActionResult {
    if (stationIds.length < 2) {
      return { success: false, error: 'Line needs at least 2 stations' };
    }

    // Validate all stations exist
    for (const sid of stationIds) {
      if (!state.stations[sid]) {
        return { success: false, error: `Station ${sid} not found` };
      }
    }

    // Calculate total cost for missing tracks
    let totalTrackCost = 0;

    for (let i = 0; i < stationIds.length - 1; i++) {
      const sid1 = stationIds[i];
      const sid2 = stationIds[i + 1];
      if (!sid1 || !sid2) continue;

      const s1 = state.stations[sid1];
      const s2 = state.stations[sid2];
      if (!s1 || !s2) continue;

      const existingTrack = LineManager.findTrackBetween(state, s1.pos, s2.pos);

      if (!existingTrack) {
        // Track doesn't exist - calculate cost for auto-build
        const cost = TrackManager.calculateCost(s1.pos, s2.pos, ruleset);
        totalTrackCost += cost;
      }
    }

    // Check if we have enough funds for missing tracks
    if (totalTrackCost > 0 && state.economy.funds < totalTrackCost) {
      return {
        success: false,
        error: `Insufficient funds for tracks. Need $${totalTrackCost.toLocaleString()}, have $${state.economy.funds.toLocaleString()}`
      };
    }

    // Build missing tracks and collect all track IDs
    const trackIds: string[] = [];
    for (let i = 0; i < stationIds.length - 1; i++) {
      const sid1 = stationIds[i];
      const sid2 = stationIds[i + 1];
      if (!sid1 || !sid2) continue;

      const s1 = state.stations[sid1];
      const s2 = state.stations[sid2];
      if (!s1 || !s2) continue;

      let trackId = LineManager.findTrackBetween(state, s1.pos, s2.pos);

      if (!trackId) {
        // Build the track
        const result = TrackManager.build(state, s1.pos, s2.pos, ruleset);
        if (!result.success) {
          return { success: false, error: `Failed to auto-build track between ${s1.name} and ${s2.name}: ${result.error}` };
        }

        // Find the newly created track
        trackId = LineManager.findTrackBetween(state, s1.pos, s2.pos);
        if (!trackId) {
          // This should not happen if build succeeded
          return { success: false, error: `Internal error: Track was built but could not be found` };
        }
      }

      trackIds.push(trackId);
    }

    const id = `line_${state.nextLineId}`;
    state.nextLineId++;

    state.lines[id] = {
      id,
      name,
      color,
      stationIds,
      trackIds,
      trainCount: 0,
      turnProcessedPassengers: 0,
      turnRevenue: 0,
    };

    return { success: true };
  }

  /** Modify a line's station order and optionally its name/color */
  static modify(state: SimulationState, lineId: string, stationIds: string[], name?: string, color?: string): ActionResult {
    const line = state.lines[lineId];
    if (!line) return { success: false, error: 'Line not found' };
    if (stationIds.length < 2) return { success: false, error: 'Line needs at least 2 stations' };

    for (const sid of stationIds) {
      if (!state.stations[sid]) return { success: false, error: `Station ${sid} not found` };
    }

    const trackIds: string[] = [];
    for (let i = 0; i < stationIds.length - 1; i++) {
      const sid1 = stationIds[i];
      const sid2 = stationIds[i + 1];
      if (!sid1 || !sid2) continue;

      const s1 = state.stations[sid1];
      const s2 = state.stations[sid2];
      if (!s1 || !s2) {
        return { success: false, error: `Station ${sid1 || sid2} not found` };
      }

      const track = LineManager.findTrackBetween(state, s1.pos, s2.pos);
      if (!track) {
        return { success: false, error: `No track between stations` };
      }
      trackIds.push(track);
    }

    line.stationIds = stationIds;
    line.trackIds = trackIds;

    // Update name and color if provided
    if (name !== undefined && name.length > 0) {
      line.name = name;
    }
    if (color !== undefined && color.length > 0) {
      line.color = color;
    }

    return { success: true };
  }

  /** Delete a line (must have no trains) */
  static delete(state: SimulationState, lineId: string): ActionResult {
    const line = state.lines[lineId];
    if (!line) {
      return { success: false, error: 'Line not found' };
    }

    // Check if line has any trains
    if (line.trainCount > 0) {
      return {
        success: false,
        error: `Cannot delete line with ${line.trainCount} train(s). Remove trains first.`,
      };
    }

    // Delete the line (tracks are NOT deleted - they may be shared)
    delete state.lines[lineId];
    return { success: true };
  }

  private static findTrackBetween(
    state: SimulationState,
    pos1: { x: number; y: number },
    pos2: { x: number; y: number },
  ): string | null {
    for (const t of Object.values(state.tracks)) {
      if ((t.from.x === pos1.x && t.from.y === pos1.y && t.to.x === pos2.x && t.to.y === pos2.y) ||
          (t.from.x === pos2.x && t.from.y === pos2.y && t.to.x === pos1.x && t.to.y === pos1.y)) {
        return t.id;
      }
    }
    return null;
  }
}
