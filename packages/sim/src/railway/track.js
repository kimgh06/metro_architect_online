"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TrackManager = void 0;
const constants_1 = require("../core/constants");
class TrackManager {
    static calculateCost(from, to, ruleset) {
        const length = (0, constants_1.euclideanDistance)(from.x, from.y, to.x, to.y);
        return Math.trunc((length * ruleset.economy.railBuildCostPerUnit) / 100);
    }
    static totalLength(state) {
        let total = 0;
        for (const track of Object.values(state.tracks)) {
            total += track.length;
        }
        return total;
    }
    static build(state, from, to, ruleset) {
        if (from.x < 0 || from.x >= state.cityWidth || from.y < 0 || from.y >= state.cityHeight) {
            return { success: false, error: 'Origin out of bounds' };
        }
        if (to.x < 0 || to.x >= state.cityWidth || to.y < 0 || to.y >= state.cityHeight) {
            return { success: false, error: 'Destination out of bounds' };
        }
        if (from.x === to.x && from.y === to.y) {
            return { success: false, error: 'Cannot build track to same position' };
        }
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
        const length = (0, constants_1.euclideanDistance)(from.x, from.y, to.x, to.y);
        const id = `track_${state.nextTrackId}`;
        state.nextTrackId++;
        state.tracks[id] = { id, from, to, length };
        state.economy.funds -= cost;
        return { success: true };
    }
    static remove(state, trackId) {
        if (!state.tracks[trackId]) {
            return { success: false, error: 'Track not found' };
        }
        for (const line of Object.values(state.lines)) {
            if (line.trackIds.includes(trackId)) {
                return { success: false, error: 'Track in use by a line' };
            }
        }
        delete state.tracks[trackId];
        return { success: true };
    }
}
exports.TrackManager = TrackManager;
//# sourceMappingURL=track.js.map