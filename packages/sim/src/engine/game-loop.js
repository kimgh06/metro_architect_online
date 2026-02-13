"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.GameLoop = void 0;
const prng_1 = require("../core/prng");
const action_handler_1 = require("./action-handler");
const train_1 = require("../railway/train");
const economy_manager_1 = require("../economy/economy-manager");
const trust_1 = require("../economy/trust");
const demand_model_1 = require("../demand/demand-model");
const od_matrix_1 = require("../demand/od-matrix");
class GameLoop {
    rng;
    ruleset;
    demandModel;
    constructor(seed, ruleset, state) {
        console.log('[GL] constructor | seed:', seed, '| startTick:', state.tick);
        this.rng = new prng_1.PRNG(seed);
        this.ruleset = ruleset;
        for (let i = 0; i < state.tick; i++) {
            this.rng.nextInt();
        }
        const odMatrix = od_matrix_1.ODMatrix.build(state.city);
        this.demandModel = new demand_model_1.DemandModel(odMatrix);
        console.log('[GL] OD matrix built | entries:', odMatrix.entries.length);
    }
    processTick(state, input) {
        if (state.gameOver)
            return;
        if (input && input.actions.length > 0) {
            action_handler_1.ActionHandler.handleAll(state, input.actions, this.ruleset);
        }
        const newPassengers = this.demandModel.generateDemand(state, this.rng, this.ruleset);
        for (const [stationId, passengers] of newPassengers) {
            const station = state.stations[stationId];
            if (station) {
                station.waitingPassengers += passengers.length;
            }
        }
        const processed = train_1.TrainManager.tickTrains(state, this.ruleset);
        state.totalProcessedPassengers += processed;
        state.turnProcessedPassengers += processed;
        this.updateCongestionMetrics(state);
        if (state.tick > 0 && state.tick % this.ruleset.ticksPerTurn === 0) {
            const turnNum = state.tick / this.ruleset.ticksPerTurn;
            economy_manager_1.EconomyManager.processTurn(state, this.ruleset);
            trust_1.TrustManager.updateTrust(state, this.ruleset);
            console.log('[GL] turn', turnNum, '| funds:', state.economy.funds, '| profit:', state.economy.profit, '| trust:', state.trust, '| passengers:', state.turnProcessedPassengers, '| stations:', Object.keys(state.stations).length, '| trains:', Object.keys(state.trains).length);
            const loseReason = trust_1.TrustManager.checkLoseCondition(state, this.ruleset);
            if (loseReason) {
                console.warn('[GL] GAME OVER |', loseReason, '| tick:', state.tick);
                state.gameOver = true;
                state.gameOverReason = loseReason;
                return;
            }
        }
        if (state.tick >= this.ruleset.maxTicks) {
            console.log('[GL] GAME OVER | time limit | tick:', state.tick);
            state.gameOver = true;
            state.gameOverReason = 'Time limit reached';
            return;
        }
        state.tick++;
    }
    updateCongestionMetrics(state) {
        const stations = Object.values(state.stations);
        if (stations.length === 0)
            return;
        let totalCongestion = 0;
        for (const station of stations) {
            const congestion = Math.min(1000, Math.trunc((station.waitingPassengers * 1000) / station.capacity));
            totalCongestion += congestion;
        }
        const avgCongestion = Math.trunc(totalCongestion / stations.length);
        state.congestionSum += avgCongestion;
        state.congestionCount++;
        const punctuality = 1000 - avgCongestion;
        state.punctualitySum += punctuality;
        state.punctualityCount++;
    }
}
exports.GameLoop = GameLoop;
//# sourceMappingURL=game-loop.js.map