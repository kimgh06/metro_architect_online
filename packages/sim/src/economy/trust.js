"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TrustManager = void 0;
class TrustManager {
    static updateTrust(state, ruleset) {
        if (state.economy.profit >= 0) {
            state.trust = Math.min(state.trust + ruleset.trust.surplusRecovery, ruleset.trust.max);
            state.economy.consecutiveDeficitTurns = 0;
            state.economy.consecutiveSurplusTurns++;
            if (state.economy.consecutiveSurplusTurns > state.economy.maxConsecutiveSurplus) {
                state.economy.maxConsecutiveSurplus = state.economy.consecutiveSurplusTurns;
            }
        }
        else {
            state.trust = Math.max(state.trust - ruleset.trust.deficitDecay, 0);
            state.economy.consecutiveDeficitTurns++;
            state.economy.consecutiveSurplusTurns = 0;
        }
    }
    static checkLoseCondition(state, ruleset) {
        if (state.trust <= ruleset.trust.bankruptcyThreshold) {
            return 'Trust dropped to zero';
        }
        if (state.economy.consecutiveDeficitTurns >= ruleset.trust.bankruptcyTurnsToLose) {
            return `Bankrupt for ${ruleset.trust.bankruptcyTurnsToLose} consecutive turns`;
        }
        return null;
    }
}
exports.TrustManager = TrustManager;
//# sourceMappingURL=trust.js.map