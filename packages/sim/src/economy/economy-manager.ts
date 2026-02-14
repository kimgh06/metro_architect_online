import type { SimulationState, Ruleset } from '../core/types';
import { TrackManager } from '../railway/track';
import { TrainManager } from '../railway/train';

export class EconomyManager {
  /**
   * Process end-of-turn economics.
   * Called every `ticksPerTurn` ticks.
   */
  static processTurn(state: SimulationState, ruleset: Ruleset): void {
    const totalTrackLength = TrackManager.totalLength(state);

    // Calculate tier-specific train maintenance
    let trainMaintenance = 0;
    for (const train of Object.values(state.trains)) {
      const tier = train.tier || 'local';
      const tierConfig = ruleset.train.tiers[tier];
      trainMaintenance += tierConfig.maintenance;
    }

    // Calculate revenue and maintenance
    const revenue = state.turnProcessedPassengers * ruleset.economy.farePerPassenger;
    const maintenance =
      Math.trunc((totalTrackLength * ruleset.economy.railMaintenancePerUnit) / 100) +
      trainMaintenance;

    const profit = revenue - maintenance;

    state.economy.revenue = revenue;
    state.economy.maintenance = maintenance;
    state.economy.profit = profit;
    state.economy.funds += profit;

    // Update per-line revenue and reset turnProcessedPassengers
    for (const line of Object.values(state.lines)) {
      line.turnRevenue = line.turnProcessedPassengers * ruleset.economy.farePerPassenger;
      line.turnProcessedPassengers = 0;
    }

    // Reset turn passenger counter
    state.turnProcessedPassengers = 0;
  }

  /** Calculate estimated maintenance per turn (for UI preview) */
  static estimateMaintenance(state: SimulationState, ruleset: Ruleset): number {
    const totalTrackLength = TrackManager.totalLength(state);

    // Calculate tier-specific train maintenance
    let trainMaintenance = 0;
    for (const train of Object.values(state.trains)) {
      const tier = train.tier || 'local';
      const tierConfig = ruleset.train.tiers[tier];
      trainMaintenance += tierConfig.maintenance;
    }

    return (
      Math.trunc((totalTrackLength * ruleset.economy.railMaintenancePerUnit) / 100) +
      trainMaintenance
    );
  }
}
