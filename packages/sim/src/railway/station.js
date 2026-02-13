"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.StationManager = void 0;
const STATION_NAMES = [
    'Central', 'Park', 'Harbor', 'Market', 'Union', 'Tech', 'Metro',
    'North', 'South', 'East', 'West', 'Plaza', 'Cross', 'Bridge',
    'Hill', 'Lake', 'River', 'Tower', 'Gate', 'Port', 'Bay',
    'Summit', 'Valley', 'Grove', 'Forge', 'Mill', 'Works', 'Hub',
    'Civic', 'Grand', 'Royal', 'Crown', 'Star', 'Moon', 'Sun',
];
class StationManager {
    static build(state, pos, ruleset) {
        if (pos.x < 0 || pos.x >= state.cityWidth || pos.y < 0 || pos.y >= state.cityHeight) {
            return { success: false, error: 'Position out of bounds' };
        }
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
    static remove(state, stationId) {
        if (!state.stations[stationId]) {
            return { success: false, error: 'Station not found' };
        }
        for (const line of Object.values(state.lines)) {
            if (line.stationIds.includes(stationId)) {
                return { success: false, error: 'Station in use by a line' };
            }
        }
        delete state.stations[stationId];
        return { success: true };
    }
}
exports.StationManager = StationManager;
//# sourceMappingURL=station.js.map