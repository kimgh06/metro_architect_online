"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ODMatrix = void 0;
const zone_1 = require("../city/zone");
class ODMatrix {
    entries = [];
    static build(city) {
        const matrix = new ODMatrix();
        const h = city.length;
        const w = city[0].length;
        const origins = [];
        const destinations = [];
        for (let y = 0; y < h; y++) {
            for (let x = 0; x < w; x++) {
                const cell = city[y][x];
                if ((0, zone_1.isOriginZone)(cell.zone))
                    origins.push(cell);
                if ((0, zone_1.isDestinationZone)(cell.zone))
                    destinations.push(cell);
            }
        }
        for (const o of origins) {
            for (const d of destinations) {
                const dist = Math.abs(o.pos.x - d.pos.x) + Math.abs(o.pos.y - d.pos.y);
                if (dist === 0)
                    continue;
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
    totalWeight() {
        let sum = 0;
        for (const e of this.entries)
            sum += e.weight;
        return sum;
    }
}
exports.ODMatrix = ODMatrix;
//# sourceMappingURL=od-matrix.js.map