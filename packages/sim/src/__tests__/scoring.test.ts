import { describe, it, expect } from 'vitest';
import { ScoreCalculator } from '../scoring/score-calculator';
import { createInitialState } from '../engine/simulation-state';
import { loadRuleset } from '../core/constants';

describe('ScoreCalculator', () => {
  const ruleset = loadRuleset();

  it('should calculate score with all components', () => {
    const state = createInitialState(42, ruleset);
    state.totalProcessedPassengers = 100;
    state.punctualitySum = 800;
    state.punctualityCount = 1;
    state.economy.maxConsecutiveSurplus = 5;
    state.congestionSum = 200;
    state.congestionCount = 1;

    const score = ScoreCalculator.calculate(state, ruleset);
    const s = ruleset.scoring;

    const expected =
      100 * s.passengerWeight +
      800 * s.punctualityWeight +
      5 * s.surplusStreakWeight -
      200 * s.congestionPenalty;

    expect(score).toBe(expected);
  });

  it('should handle zero counts gracefully', () => {
    const state = createInitialState(42, ruleset);
    // All stats at 0

    const score = ScoreCalculator.calculate(state, ruleset);
    expect(score).toBe(0);
  });

  it('should handle integer division correctly', () => {
    const state = createInitialState(42, ruleset);
    state.punctualitySum = 7;
    state.punctualityCount = 3;
    // 7 / 3 = 2.33 -> Math.trunc -> 2

    const score = ScoreCalculator.calculate(state, ruleset);
    expect(typeof score).toBe('number');
    expect(Number.isInteger(score)).toBe(true);
  });
});
