import { describe, it, expect } from 'vitest';
import { EconomyManager } from '../economy/economy-manager';
import { TrustManager } from '../economy/trust';
import { createInitialState } from '../engine/simulation-state';
import { loadRuleset } from '../core/constants';

describe('EconomyManager', () => {
  const ruleset = loadRuleset();

  it('should calculate revenue from processed passengers', () => {
    const state = createInitialState(42, ruleset);
    state.turnProcessedPassengers = 10;

    EconomyManager.processTurn(state, ruleset);

    expect(state.economy.revenue).toBe(10 * ruleset.economy.farePerPassenger);
  });

  it('should calculate maintenance from tracks and trains', () => {
    const state = createInitialState(42, ruleset);

    // Add a track with length 200 (2 cells)
    state.tracks['t1'] = { id: 't1', from: { x: 0, y: 0 }, to: { x: 2, y: 0 }, length: 200 };
    // Add a train
    state.trains['tr1'] = {
      id: 'tr1', lineId: 'l1', currentSegmentIndex: 0,
      progress: 0, direction: 1, passengers: 0, capacity: 100,
    };

    EconomyManager.processTurn(state, ruleset);

    const expectedMaint =
      Math.trunc((200 * ruleset.economy.railMaintenancePerUnit) / 100) +
      1 * ruleset.economy.trainMaintenance;
    expect(state.economy.maintenance).toBe(expectedMaint);
  });

  it('should add profit to funds', () => {
    const state = createInitialState(42, ruleset);
    const initialFunds = state.economy.funds;
    state.turnProcessedPassengers = 50;

    EconomyManager.processTurn(state, ruleset);

    const expectedRevenue = 50 * ruleset.economy.farePerPassenger;
    expect(state.economy.funds).toBe(initialFunds + expectedRevenue);
  });
});

describe('TrustManager', () => {
  const ruleset = loadRuleset();

  it('should increase trust on surplus', () => {
    const state = createInitialState(42, ruleset);
    state.economy.profit = 1000; // surplus

    const initialTrust = state.trust;
    TrustManager.updateTrust(state, ruleset);

    expect(state.trust).toBe(initialTrust + ruleset.trust.surplusRecovery);
    expect(state.economy.consecutiveSurplusTurns).toBe(1);
    expect(state.economy.consecutiveDeficitTurns).toBe(0);
  });

  it('should decrease trust on deficit', () => {
    const state = createInitialState(42, ruleset);
    state.economy.profit = -1000; // deficit

    const initialTrust = state.trust;
    TrustManager.updateTrust(state, ruleset);

    expect(state.trust).toBe(initialTrust - ruleset.trust.deficitDecay);
    expect(state.economy.consecutiveDeficitTurns).toBe(1);
    expect(state.economy.consecutiveSurplusTurns).toBe(0);
  });

  it('should not exceed max trust', () => {
    const state = createInitialState(42, ruleset);
    state.trust = ruleset.trust.max;
    state.economy.profit = 1000;

    TrustManager.updateTrust(state, ruleset);
    expect(state.trust).toBe(ruleset.trust.max);
  });

  it('should detect trust=0 lose condition', () => {
    const state = createInitialState(42, ruleset);
    state.trust = 0;

    const reason = TrustManager.checkLoseCondition(state, ruleset);
    expect(reason).toContain('zero');
  });

  it('should detect bankruptcy lose condition', () => {
    const state = createInitialState(42, ruleset);
    state.economy.consecutiveDeficitTurns = ruleset.trust.bankruptcyTurnsToLose;

    const reason = TrustManager.checkLoseCondition(state, ruleset);
    expect(reason).toContain('Bankrupt');
  });
});
