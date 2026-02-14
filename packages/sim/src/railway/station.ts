import type { GridPos, SimulationState, Ruleset, ActionResult } from '../core/types';

const STATION_NAMES = [
  'Central', 'Park', 'Harbor', 'Market', 'Union', 'Tech', 'Metro',
  'North', 'South', 'East', 'West', 'Plaza', 'Cross', 'Bridge',
  'Hill', 'Lake', 'River', 'Tower', 'Gate', 'Port', 'Bay',
  'Summit', 'Valley', 'Grove', 'Forge', 'Mill', 'Works', 'Hub',
  'Civic', 'Grand', 'Royal', 'Crown', 'Star', 'Moon', 'Sun',
];

export class StationManager {
  /** Build a station at a grid position */
  static build(state: SimulationState, pos: GridPos, ruleset: Ruleset): ActionResult {
    if (pos.x < 0 || pos.x >= state.cityWidth || pos.y < 0 || pos.y >= state.cityHeight) {
      return { success: false, error: 'Position out of bounds' };
    }

    // Check for existing station at same position
    for (const s of Object.values(state.stations)) {
      if (s.pos.x === pos.x && s.pos.y === pos.y) {
        return { success: false, error: 'Station already exists at this position' };
      }
    }

    const cost = ruleset.economy.stationCost;
    if (state.economy.funds < cost) {
      return { success: false, error: 'Insufficient funds' };
    }

    const id = `station_${state.nextStationId}`;
    const nameIdx = state.nextStationId % STATION_NAMES.length;
    const name = `${STATION_NAMES[nameIdx]} Stn`;
    state.nextStationId++;

    state.stations[id] = {
      id,
      pos,
      name,
      capacity: ruleset.station.defaultCapacity,
      waitingPassengers: 0,
    };
    state.economy.funds -= cost;

    return { success: true };
  }

  /** Remove a station by ID */
  static remove(state: SimulationState, stationId: string): ActionResult {
    if (!state.stations[stationId]) {
      return { success: false, error: 'Station not found' };
    }

    // Check if any line uses this station
    for (const line of Object.values(state.lines)) {
      if (line.stationIds.includes(stationId)) {
        return { success: false, error: 'Station in use by a line' };
      }
    }

    delete state.stations[stationId];
    return { success: true };
  }

  /** Rename a station */
  static rename(state: SimulationState, stationId: string, newName: string): ActionResult {
    const station = state.stations[stationId];
    if (!station) {
      return { success: false, error: 'Station not found' };
    }

    const trimmed = newName.trim();
    if (!trimmed) {
      return { success: false, error: 'Station name cannot be empty' };
    }

    if (trimmed.length > 30) {
      return { success: false, error: 'Station name too long (max 30 characters)' };
    }

    station.name = trimmed;
    return { success: true };
  }
}
