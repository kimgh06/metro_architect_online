"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ReplayRunner = void 0;
const constants_1 = require("../core/constants");
const simulation_state_1 = require("../engine/simulation-state");
const game_loop_1 = require("../engine/game-loop");
const score_calculator_1 = require("../scoring/score-calculator");
class ReplayRunner {
    run(replay) {
        try {
            const ruleset = (0, constants_1.loadRuleset)();
            if (replay.rulesetVersion !== ruleset.version) {
                return {
                    valid: false,
                    score: 0,
                    totalPassengers: 0,
                    endTick: 0,
                    gameOverReason: null,
                    error: `Ruleset version mismatch: ${replay.rulesetVersion} vs ${ruleset.version}`,
                };
            }
            const state = (0, simulation_state_1.createInitialState)(replay.seed, ruleset);
            const loop = new game_loop_1.GameLoop(replay.seed, ruleset, state);
            const inputMap = new Map();
            for (const input of replay.inputs) {
                inputMap.set(input.tick, input);
            }
            while (state.tick <= replay.endTick && !state.gameOver) {
                const input = inputMap.get(state.tick);
                loop.processTick(state, input);
            }
            const score = score_calculator_1.ScoreCalculator.calculate(state, ruleset);
            return {
                valid: true,
                score,
                totalPassengers: state.totalProcessedPassengers,
                endTick: state.tick,
                gameOverReason: state.gameOverReason,
            };
        }
        catch (err) {
            return {
                valid: false,
                score: 0,
                totalPassengers: 0,
                endTick: 0,
                gameOverReason: null,
                error: err instanceof Error ? err.message : 'Unknown error',
            };
        }
    }
}
exports.ReplayRunner = ReplayRunner;
//# sourceMappingURL=replay-runner.js.map