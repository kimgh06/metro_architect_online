"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ReplayRecorder = void 0;
class ReplayRecorder {
    inputs = [];
    seed;
    rulesetVersion;
    cityWidth;
    cityHeight;
    constructor(seed, rulesetVersion, cityWidth, cityHeight) {
        this.seed = seed;
        this.rulesetVersion = rulesetVersion;
        this.cityWidth = cityWidth;
        this.cityHeight = cityHeight;
    }
    recordTick(tick, actions) {
        if (actions.length > 0) {
            this.inputs.push({ tick, actions });
        }
    }
    toReplay(endTick, hmac) {
        return {
            formatVersion: '1.0.0',
            seed: this.seed,
            rulesetVersion: this.rulesetVersion,
            cityWidth: this.cityWidth,
            cityHeight: this.cityHeight,
            inputs: [...this.inputs],
            endTick,
            hmac,
        };
    }
    getInputsJson() {
        return JSON.stringify(this.inputs);
    }
}
exports.ReplayRecorder = ReplayRecorder;
//# sourceMappingURL=replay-recorder.js.map