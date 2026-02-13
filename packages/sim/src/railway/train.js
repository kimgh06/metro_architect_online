"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TrainManager = void 0;
class TrainManager {
    static addTrain(state, lineId, ruleset) {
        const line = state.lines[lineId];
        if (!line)
            return { success: false, error: 'Line not found' };
        if (line.stationIds.length < 2)
            return { success: false, error: 'Line has no route' };
        const cost = ruleset.economy.trainCost;
        if (state.economy.funds < cost) {
            return { success: false, error: 'Insufficient funds' };
        }
        const id = `train_${state.nextTrainId}`;
        state.nextTrainId++;
        state.trains[id] = {
            id,
            lineId,
            currentSegmentIndex: 0,
            progress: 0,
            direction: 1,
            passengers: 0,
            capacity: ruleset.train.defaultCapacity,
        };
        line.trainCount++;
        state.economy.funds -= cost;
        return { success: true };
    }
    static removeTrain(state, lineId) {
        const line = state.lines[lineId];
        if (!line)
            return { success: false, error: 'Line not found' };
        if (line.trainCount <= 0)
            return { success: false, error: 'No trains on this line' };
        const trainIds = Object.keys(state.trains).filter((id) => state.trains[id].lineId === lineId);
        if (trainIds.length === 0)
            return { success: false, error: 'No trains found' };
        const removeId = trainIds[trainIds.length - 1];
        delete state.trains[removeId];
        line.trainCount--;
        return { success: true };
    }
    static tickTrains(state, ruleset) {
        let processed = 0;
        for (const train of Object.values(state.trains)) {
            const line = state.lines[train.lineId];
            if (!line || line.stationIds.length < 2)
                continue;
            const maxSegments = line.stationIds.length - 1;
            train.progress += ruleset.train.speedPerTick;
            if (train.progress >= 1000) {
                train.progress = 0;
                const nextIdx = train.direction === 1
                    ? train.currentSegmentIndex + 1
                    : train.currentSegmentIndex;
                const stationId = line.stationIds[nextIdx];
                const station = state.stations[stationId];
                if (station) {
                    const unloaded = Math.trunc(train.passengers * 300 / 1000);
                    processed += unloaded;
                    train.passengers = Math.max(0, train.passengers - unloaded);
                    const available = Math.min(station.waitingPassengers, train.capacity - train.passengers);
                    train.passengers += available;
                    station.waitingPassengers -= available;
                }
                if (train.direction === 1) {
                    train.currentSegmentIndex++;
                    if (train.currentSegmentIndex >= maxSegments) {
                        train.currentSegmentIndex = maxSegments - 1;
                        train.direction = -1;
                    }
                }
                else {
                    train.currentSegmentIndex--;
                    if (train.currentSegmentIndex < 0) {
                        train.currentSegmentIndex = 0;
                        train.direction = 1;
                    }
                }
            }
        }
        return processed;
    }
    static totalTrains(state) {
        return Object.keys(state.trains).length;
    }
}
exports.TrainManager = TrainManager;
//# sourceMappingURL=train.js.map