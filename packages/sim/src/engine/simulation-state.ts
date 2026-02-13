import type { SimulationState, Ruleset } from '../core/types';
import { CityGenerator } from '../city/city-generator';

/** Create a fresh simulation state for a given seed and ruleset */
export function createInitialState(seed: number, ruleset: Ruleset): SimulationState {
  const city = CityGenerator.generate(seed, ruleset);

  return {
    tick: 0,
    seed,
    rulesetVersion: ruleset.version,
    city,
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
