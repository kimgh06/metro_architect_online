import { PRNG } from '../core/prng';
import type { SimulationState, Ruleset, TickInput } from '../core/types';
import { ActionHandler } from './action-handler';
import { TrainManager } from '../railway/train';
import { EconomyManager } from '../economy/economy-manager';
import { TrustManager } from '../economy/trust';
import { DemandModel } from '../demand/demand-model';
import { ODMatrix } from '../demand/od-matrix';
import { migrateState } from './simulation-state';
import { CityGenerator } from '../city/city-generator';

export class GameLoop {
  private rng: PRNG;
  private ruleset: Ruleset;
  private demandModel: DemandModel;
  private onTurnEnd?: (turnNumber: number, revenue: number, maintenance: number, profit: number) => void;

  constructor(seed: number, ruleset: Ruleset, state: SimulationState, onTurnEnd?: (turnNumber: number, revenue: number, maintenance: number, profit: number) => void) {
    console.log('[GL] constructor | seed:', seed, '| startTick:', state.tick);
    this.onTurnEnd = onTurnEnd;

    // Migrate state if needed
    migrateState(state, ruleset);

    // Initialize PRNG from seed + current tick for consistency
    this.rng = new PRNG(seed);
    this.ruleset = ruleset;

    // Advance PRNG to current tick position (for replay resume)
    for (let i = 0; i < state.tick; i++) {
      this.rng.nextInt();
    }

    // Build OD matrix from city
    const odMatrix = ODMatrix.build(state.city);
    this.demandModel = new DemandModel(odMatrix);
    console.log('[GL] OD matrix built | entries:', odMatrix.entries.length);
  }

  /**
   * Process a single tick.
   * 1. Apply player actions
   * 2. Generate demand (passengers)
   * 3. Move trains
   * 4. Process economics (every N ticks)
   * 5. Check lose conditions
   */
  processTick(state: SimulationState, input?: TickInput): void {
    if (state.gameOver) return;

    // 1. Apply player actions
    if (input && input.actions.length > 0) {
      ActionHandler.handleAll(state, input.actions, this.ruleset);
    }

    // Don't advance time until at least one line exists
    const hasLines = Object.keys(state.lines).length > 0;
    if (!hasLines) {
      return;
    }

    // 2. Generate demand - add passengers to stations
    const newPassengers = this.demandModel.generateDemand(state, this.rng, this.ruleset);
    for (const [stationId, passengers] of newPassengers) {
      const station = state.stations[stationId];
      if (station) {
        station.waitingPassengers += passengers.length;
      }
    }

    // 3. Move trains and process passengers
    const processed = TrainManager.tickTrains(state, this.ruleset);
    state.totalProcessedPassengers += processed;
    state.turnProcessedPassengers += processed;

    // 4. Calculate congestion metrics
    this.updateCongestionMetrics(state);

    // 5. Process economics at turn boundaries
    if (state.tick > 0 && state.tick % this.ruleset.ticksPerTurn === 0) {
      const turnNum = state.tick / this.ruleset.ticksPerTurn;
      EconomyManager.processTurn(state, this.ruleset);
      TrustManager.updateTrust(state, this.ruleset);

      // Expand city by one row or column randomly
      const oldWidth = state.cityWidth;
      const oldHeight = state.cityHeight;
      const [expandedCity, cityMap, direction] = CityGenerator.expandCity(state.city, this.rng, this.ruleset);
      state.city = expandedCity;
      state.cityMap = cityMap;
      state.cityHeight = state.city.length;
      state.cityWidth = state.city[0]?.length || 0;

      // NOTE: Station/track coordinates use absolute positioning (same as cells).
      // Renderer calculates minX/minY offset automatically, so no coordinate shift needed.
      // Shifting would cause double-offset and misalignment.

      // Rebuild OD matrix with expanded city
      const odMatrix = ODMatrix.build(state.city);
      this.demandModel = new DemandModel(odMatrix);

      console.log('[GL] turn', turnNum, '| funds:', state.economy.funds, '| profit:', state.economy.profit, '| trust:', state.trust, '| passengers:', state.turnProcessedPassengers, '| stations:', Object.keys(state.stations).length, '| trains:', Object.keys(state.trains).length, '| city:', oldWidth + 'x' + oldHeight, '->', state.cityWidth + 'x' + state.cityHeight);

      // Notify UI of turn end (AFTER economics are processed)
      if (this.onTurnEnd) {
        this.onTurnEnd(turnNum, state.economy.revenue, state.economy.maintenance, state.economy.profit);
      }

      // Check lose conditions
      const loseReason = TrustManager.checkLoseCondition(state, this.ruleset);
      if (loseReason) {
        console.warn('[GL] GAME OVER |', loseReason, '| tick:', state.tick);
        state.gameOver = true;
        state.gameOverReason = loseReason;
        return;
      }
    }

    // 6. Check max turns (game time limit)
    const currentTurn = Math.floor(state.tick / this.ruleset.ticksPerTurn);
    if (currentTurn >= this.ruleset.maxTurns) {
      console.log('[GL] GAME OVER | time limit | turn:', currentTurn, '| tick:', state.tick);
      state.gameOver = true;
      state.gameOverReason = 'Time limit reached';
      return;
    }

    state.tick++;
  }

  private updateCongestionMetrics(state: SimulationState): void {
    const stations = Object.values(state.stations);
    if (stations.length === 0) return;

    let totalCongestion = 0;
    for (const station of stations) {
      // Congestion = waitingPassengers / capacity * 1000 (permille)
      const congestion = Math.min(1000, Math.trunc(
        (station.waitingPassengers * 1000) / station.capacity,
      ));
      totalCongestion += congestion;
    }

    const avgCongestion = Math.trunc(totalCongestion / stations.length);
    state.congestionSum += avgCongestion;
    state.congestionCount++;

    // Punctuality = inverse of congestion (higher = better)
    const punctuality = 1000 - avgCongestion;
    state.punctualitySum += punctuality;
    state.punctualityCount++;
  }
}
