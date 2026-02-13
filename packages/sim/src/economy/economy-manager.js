"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.EconomyManager = void 0;
const track_1 = require("../railway/track");
const train_1 = require("../railway/train");
class EconomyManager {
    static processTurn(state, ruleset) {
        const totalTrackLength = track_1.TrackManager.totalLength(state);
        const totalTrains = train_1.TrainManager.totalTrains(state);
        const revenue = state.turnProcessedPassengers * ruleset.economy.farePerPassenger;
        const maintenance = Math.trunc((totalTrackLength * ruleset.economy.railMaintenancePerUnit) / 100) +
            totalTrains * ruleset.economy.trainMaintenance;
        const profit = revenue - maintenance;
        state.economy.revenue = revenue;
        state.economy.maintenance = maintenance;
        state.economy.profit = profit;
        state.economy.funds += profit;
        state.turnProcessedPassengers = 0;
    }
    static estimateMaintenance(state, ruleset) {
        const totalTrackLength = track_1.TrackManager.totalLength(state);
        const totalTrains = train_1.TrainManager.totalTrains(state);
        return (Math.trunc((totalTrackLength * ruleset.economy.railMaintenancePerUnit) / 100) +
            totalTrains * ruleset.economy.trainMaintenance);
    }
}
exports.EconomyManager = EconomyManager;
//# sourceMappingURL=economy-manager.js.map