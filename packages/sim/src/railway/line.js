"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.LineManager = void 0;
class LineManager {
    static create(state, stationIds, name, color, ruleset) {
        if (stationIds.length < 2) {
            return { success: false, error: 'Line needs at least 2 stations' };
        }
        for (const sid of stationIds) {
            if (!state.stations[sid]) {
                return { success: false, error: `Station ${sid} not found` };
            }
        }
        const trackIds = [];
        for (let i = 0; i < stationIds.length - 1; i++) {
            const s1 = state.stations[stationIds[i]];
            const s2 = state.stations[stationIds[i + 1]];
            const track = LineManager.findTrackBetween(state, s1.pos, s2.pos);
            if (!track) {
                return { success: false, error: `No track between ${s1.name} and ${s2.name}` };
            }
            trackIds.push(track);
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
        };
        return { success: true };
    }
    static modify(state, lineId, stationIds) {
        const line = state.lines[lineId];
        if (!line)
            return { success: false, error: 'Line not found' };
        if (stationIds.length < 2)
            return { success: false, error: 'Line needs at least 2 stations' };
        for (const sid of stationIds) {
            if (!state.stations[sid])
                return { success: false, error: `Station ${sid} not found` };
        }
        const trackIds = [];
        for (let i = 0; i < stationIds.length - 1; i++) {
            const s1 = state.stations[stationIds[i]];
            const s2 = state.stations[stationIds[i + 1]];
            const track = LineManager.findTrackBetween(state, s1.pos, s2.pos);
            if (!track) {
                return { success: false, error: `No track between stations` };
            }
            trackIds.push(track);
        }
        line.stationIds = stationIds;
        line.trackIds = trackIds;
        return { success: true };
    }
    static findTrackBetween(state, pos1, pos2) {
        for (const t of Object.values(state.tracks)) {
            if ((t.from.x === pos1.x && t.from.y === pos1.y && t.to.x === pos2.x && t.to.y === pos2.y) ||
                (t.from.x === pos2.x && t.from.y === pos2.y && t.to.x === pos1.x && t.to.y === pos1.y)) {
                return t.id;
            }
        }
        return null;
    }
}
exports.LineManager = LineManager;
//# sourceMappingURL=line.js.map