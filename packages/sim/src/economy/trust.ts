import type { SimulationState, Ruleset } from '../core/types';

export class TrustManager {
  /**
   * Update trust after economic turn processing.
   * Must be called AFTER EconomyManager.processTurn.
   */
  static updateTrust(state: SimulationState, ruleset: Ruleset): void {
    if (state.economy.profit >= 0) {
      // Surplus: recover trust
      state.trust = Math.min(state.trust + ruleset.trust.surplusRecovery, ruleset.trust.max);
      state.economy.consecutiveDeficitTurns = 0;
      state.economy.consecutiveSurplusTurns++;
      if (state.economy.consecutiveSurplusTurns > state.economy.maxConsecutiveSurplus) {
        state.economy.maxConsecutiveSurplus = state.economy.consecutiveSurplusTurns;
      }
    } else {
      // Deficit: decay trust
      state.trust = Math.max(state.trust - ruleset.trust.deficitDecay, 0);
      state.economy.consecutiveDeficitTurns++;
      state.economy.consecutiveSurplusTurns = 0;
    }
  }

  /** Check lose conditions. Returns reason string or null. */
  static checkLoseCondition(state: SimulationState, ruleset: Ruleset): string | null {
    if (state.trust <= ruleset.trust.bankruptcyThreshold) {
      return 'Trust dropped to zero';
    }
    if (state.economy.consecutiveDeficitTurns >= ruleset.trust.bankruptcyTurnsToLose) {
      return `Bankrupt for ${ruleset.trust.bankruptcyTurnsToLose} consecutive turns`;
    }
    return null;
  }
}
