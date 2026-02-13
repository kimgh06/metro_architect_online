"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ScoreCalculator = void 0;
class ScoreCalculator {
    static calculate(state, ruleset) {
        const s = ruleset.scoring;
        const passengerScore = state.totalProcessedPassengers * s.passengerWeight;
        const avgPunctuality = state.punctualityCount > 0
            ? Math.trunc(state.punctualitySum / state.punctualityCount)
            : 0;
        const punctualityScore = avgPunctuality * s.punctualityWeight;
        const surplusScore = state.economy.maxConsecutiveSurplus * s.surplusStreakWeight;
        const avgCongestion = state.congestionCount > 0
            ? Math.trunc(state.congestionSum / state.congestionCount)
            : 0;
        const congestionPenalty = avgCongestion * s.congestionPenalty;
        return passengerScore + punctualityScore + surplusScore - congestionPenalty;
    }
}
exports.ScoreCalculator = ScoreCalculator;
//# sourceMappingURL=score-calculator.js.map