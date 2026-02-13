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
    const totalTrains = TrainManager.totalTrains(state);

    // Calculate revenue and maintenance
    const revenue = state.turnProcessedPassengers * ruleset.economy.farePerPassenger;
    const maintenance =
      Math.trunc((totalTrackLength * ruleset.economy.railMaintenancePerUnit) / 100) +
      totalTrains * ruleset.economy.trainMaintenance;

    const profit = revenue - maintenance;

    state.economy.revenue = revenue;
    state.economy.maintenance = maintenance;
    state.economy.profit = profit;
    state.economy.funds += profit;

    // Reset turn passenger counter
    state.turnProcessedPassengers = 0;
  }

  /** Calculate estimated maintenance per turn (for UI preview) */
  static estimateMaintenance(state: SimulationState, ruleset: Ruleset): number {
    const totalTrackLength = TrackManager.totalLength(state);
    const totalTrains = TrainManager.totalTrains(state);
    return (
      Math.trunc((totalTrackLength * ruleset.economy.railMaintenancePerUnit) / 100) +
      totalTrains * ruleset.economy.trainMaintenance
    );
  }
}
