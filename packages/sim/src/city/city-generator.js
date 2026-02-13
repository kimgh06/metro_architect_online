"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CityGenerator = void 0;
const prng_1 = require("../core/prng");
class CityGenerator {
    static generate(seed, ruleset) {
        const rng = new prng_1.PRNG(seed);
        const w = ruleset.city.defaultWidth;
        const h = ruleset.city.defaultHeight;
        const totalCells = w * h;
        const rCount = Math.trunc((totalCells * ruleset.city.residentialRatio) / 1000);
        const cCount = Math.trunc((totalCells * ruleset.city.commercialRatio) / 1000);
        const iCount = Math.trunc((totalCells * ruleset.city.industrialRatio) / 1000);
        const zones = [];
        for (let i = 0; i < rCount; i++)
            zones.push('R');
        for (let i = 0; i < cCount; i++)
            zones.push('C');
        for (let i = 0; i < iCount; i++)
            zones.push('I');
        while (zones.length < totalCells)
            zones.push('empty');
        rng.shuffle(zones);
        const grid = [];
        for (let y = 0; y < h; y++) {
            const row = [];
            for (let x = 0; x < w; x++) {
                const zone = zones[y * w + x];
                const population = zone === 'R' ? rng.range(1, 10) * 100 : 0;
                const demandGenRate = zone === 'R'
                    ? Math.trunc((population * ruleset.demand.baseGenerationRate) / 1000)
                    : 0;
                row.push({
                    pos: { x, y },
                    zone,
                    population,
                    demandGenRate,
                });
            }
            grid.push(row);
        }
        return grid;
    }
}
exports.CityGenerator = CityGenerator;
//# sourceMappingURL=city-generator.js.map