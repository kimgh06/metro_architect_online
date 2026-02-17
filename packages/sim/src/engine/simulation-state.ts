import type { SimulationState, Ruleset } from '../core/types';
import { CityGenerator } from '../city/city-generator';

/** Create a fresh simulation state for a given seed and ruleset */
export function createInitialState(seed: number, ruleset: Ruleset): SimulationState {
  const [city, cityMap] = CityGenerator.generate(seed, ruleset);

  return {
    tick: 0,
    seed,
    rulesetVersion: ruleset.version,
    city,
    cityMap,
    cityWidth: ruleset.city.defaultWidth,
    cityHeight: ruleset.city.defaultHeight,
    stations: {},
    tracks: {},
    lines: {},
    trains: {},
    economy: {
      funds: ruleset.economy.initialFunds,
      revenue: 0,
      maintenance: 0,
      profit: 0,
      consecutiveDeficitTurns: 0,
      consecutiveSurplusTurns: 0,
      maxConsecutiveSurplus: 0,
    },
    trust: ruleset.trust.initial,
    totalProcessedPassengers: 0,
    turnProcessedPassengers: 0,
    punctualitySum: 0,
    punctualityCount: 0,
    congestionSum: 0,
    congestionCount: 0,
    gameOver: false,
    gameOverReason: null,
    nextStationId: 0,
    nextTrackId: 0,
    nextLineId: 0,
    nextTrainId: 0,
  };
}

/** Migrate simulation state to match current ruleset version */
export function migrateState(state: SimulationState, ruleset: Ruleset): SimulationState {
  // Build cityMap if missing (for states saved before Map architecture)
  if (!(state as any).cityMap) {
    console.log('[Migration] Building cityMap from existing city grid');
    const cityMap: Record<string, any> = {};
    for (const row of state.city) {
      for (const cell of row) {
        cityMap[`${cell.pos.x},${cell.pos.y}`] = cell;
      }
    }
    (state as any).cityMap = cityMap;
  }

  if (state.rulesetVersion === ruleset.version) {
    return state; // No migration needed
  }

  console.log(`[Migration] Upgrading state from ${state.rulesetVersion} to ${ruleset.version}`);

  // Migration: 1.0.0 -> 1.1.0 (acceleration system + train tiers)
  if (state.rulesetVersion === '1.0.0' && ruleset.version === '1.1.0') {
    // Migrate trains: add acceleration properties ONLY if they don't exist
    for (const train of Object.values(state.trains)) {
      // Only migrate if tier doesn't exist (old train format)
      if (!(train as any).tier) {
        const localConfig = ruleset.train.tiers.local;
        (train as any).tier = 'local';
        (train as any).currentSpeed = localConfig.maxSpeed; // Start at cruising speed
        (train as any).maxSpeed = localConfig.maxSpeed;
        (train as any).acceleration = localConfig.acceleration;
        (train as any).deceleration = localConfig.deceleration;
        (train as any).dwellTicksRemaining = 0;
        // Update capacity to match local tier
        train.capacity = localConfig.capacity;
      }
    }

    // Migrate lines: add per-line metrics ONLY if they don't exist
    for (const line of Object.values(state.lines)) {
      if (!(line as any).turnProcessedPassengers) {
        (line as any).turnProcessedPassengers = 0;
      }
      if (!(line as any).turnRevenue) {
        (line as any).turnRevenue = 0;
      }
    }

    state.rulesetVersion = '1.1.0';
  }

  // Migration: 1.1.0 -> 1.2.0 (enhanced demand system)
  if (state.rulesetVersion === '1.1.0' && ruleset.version === '1.2.0') {
    // No state fields to migrate - demand parameters only affect runtime calculation
    // The new demand multipliers (rush hour, congestion feedback, trust) are
    // calculated dynamically and don't require stored state changes
    state.rulesetVersion = '1.2.0';
    console.log('[Migration] 1.1.0 → 1.2.0: Enhanced demand system with rush hour, congestion feedback, and trust modulation');
  }

  return state;
}
