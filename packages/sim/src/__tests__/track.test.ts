import { describe, it, expect } from 'vitest';
import { TrackManager } from '../railway/track';
import { createInitialState } from '../engine/simulation-state';
import { loadRuleset } from '../core/constants';

describe('TrackManager', () => {
  const ruleset = loadRuleset();

  it('should calculate cost based on distance', () => {
    const cost = TrackManager.calculateCost({ x: 0, y: 0 }, { x: 3, y: 4 }, ruleset);
    // Euclidean distance = sqrt(9+16) = 5, *100 = 500
    // Cost = 500 * 1000 / 100 = 5000
    expect(cost).toBe(5000);
  });

  it('should build track and deduct cost', () => {
    const state = createInitialState(42, ruleset);
    const initialFunds = state.economy.funds;

    const result = TrackManager.build(state, { x: 0, y: 0 }, { x: 1, y: 0 }, ruleset);
    expect(result.success).toBe(true);
    expect(Object.keys(state.tracks).length).toBe(1);
    expect(state.economy.funds).toBeLessThan(initialFunds);
  });

  it('should reject duplicate track', () => {
    const state = createInitialState(42, ruleset);
    TrackManager.build(state, { x: 0, y: 0 }, { x: 1, y: 0 }, ruleset);

    const result = TrackManager.build(state, { x: 0, y: 0 }, { x: 1, y: 0 }, ruleset);
    expect(result.success).toBe(false);
    expect(result.error).toContain('already exists');
  });

  it('should reject out-of-bounds track', () => {
    const state = createInitialState(42, ruleset);
    const result = TrackManager.build(state, { x: -1, y: 0 }, { x: 0, y: 0 }, ruleset);
    expect(result.success).toBe(false);
  });

  it('should reject when insufficient funds', () => {
    const state = createInitialState(42, ruleset);
    state.economy.funds = 0;

    const result = TrackManager.build(state, { x: 0, y: 0 }, { x: 1, y: 0 }, ruleset);
    expect(result.success).toBe(false);
    expect(result.error).toContain('Insufficient');
  });
});
