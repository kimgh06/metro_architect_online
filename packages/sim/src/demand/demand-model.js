"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DemandModel = void 0;
class DemandModel {
    odMatrix;
    constructor(odMatrix) {
        this.odMatrix = odMatrix;
    }
    generateDemand(state, rng, ruleset) {
        const newPassengers = new Map();
        if (this.odMatrix.entries.length === 0)
            return newPassengers;
        const stationList = Object.values(state.stations);
        if (stationList.length === 0)
            return newPassengers;
        const baseCount = ruleset.demand.baseGenerationRate;
        const count = Math.max(1, Math.trunc(baseCount * stationList.length / 10));
        for (let i = 0; i < count; i++) {
            const entryIdx = rng.range(0, this.odMatrix.entries.length - 1);
            const entry = this.odMatrix.entries[entryIdx];
            const originStation = this.findNearestStation(entry.originX, entry.originY, stationList);
            const destStation = this.findNearestStation(entry.destX, entry.destY, stationList);
            if (!originStation || !destStation)
                continue;
            if (originStation.id === destStation.id)
                continue;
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
    findNearestStation(x, y, stations) {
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
exports.DemandModel = DemandModel;
//# sourceMappingURL=demand-model.js.map