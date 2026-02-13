import { describe, it, expect } from 'vitest';
import { createInitialState } from '../engine/simulation-state';
import { GameLoop } from '../engine/game-loop';
import { ScoreCalculator } from '../scoring/score-calculator';
import { loadRuleset } from '../core/constants';
import type { TickInput } from '../core/types';

describe('Replay Determinism', () => {
  const ruleset = loadRuleset();
  const seed = 42;

  // Prepare a sequence of actions
  const inputs: TickInput[] = [
    { tick: 0, actions: [{ type: 'BUILD_STATION', pos: { x: 5, y: 5 } }] },
    { tick: 1, actions: [{ type: 'BUILD_STATION', pos: { x: 10, y: 10 } }] },
    { tick: 2, actions: [
      { type: 'BUILD_TRACK', from: { x: 5, y: 5 }, to: { x: 10, y: 10 } },
    ]},
    { tick: 3, actions: [
      { type: 'CREATE_LINE', stationIds: ['station_0', 'station_1'], name: 'Line 1', color: '#4ecdc4' },
    ]},
    { tick: 4, actions: [{ type: 'ADD_TRAIN', lineId: 'line_0' }] },
  ];

  function runSimulation() {
    const state = createInitialState(seed, ruleset);
    const loop = new GameLoop(seed, ruleset, state);

    const inputMap = new Map<number, TickInput>();
    for (const input of inputs) {
      inputMap.set(input.tick, input);
    }

    // Run for 200 ticks
    for (let i = 0; i < 200; i++) {
      const input = inputMap.get(state.tick);
      loop.processTick(state, input);
    }

    return state;
  }

  it('should produce identical state for same seed + same inputs', () => {
    const state1 = runSimulation();
    const state2 = runSimulation();

    expect(state1.tick).toBe(state2.tick);
    expect(state1.economy.funds).toBe(state2.economy.funds);
    expect(state1.trust).toBe(state2.trust);
    expect(state1.totalProcessedPassengers).toBe(state2.totalProcessedPassengers);
    expect(state1.economy.consecutiveDeficitTurns).toBe(state2.economy.consecutiveDeficitTurns);
    expect(state1.economy.consecutiveSurplusTurns).toBe(state2.economy.consecutiveSurplusTurns);
    expect(state1.punctualitySum).toBe(state2.punctualitySum);
    expect(state1.congestionSum).toBe(state2.congestionSum);

    const score1 = ScoreCalculator.calculate(state1, ruleset);
    const score2 = ScoreCalculator.calculate(state2, ruleset);
    expect(score1).toBe(score2);
  });

  it('should produce different state for different seed', () => {
    const state1 = runSimulation();

    // Run with different seed
    const state2 = createInitialState(99, ruleset);
    const loop2 = new GameLoop(99, ruleset, state2);
    for (let i = 0; i < 200; i++) {
      loop2.processTick(state2);
    }

    // Cities should differ somewhere (check multiple cells)
    let differences = 0;
    for (let y = 0; y < 5; y++) {
      for (let x = 0; x < 5; x++) {
        if (state1.city[y][x].zone !== state2.city[y][x].zone) differences++;
      }
    }
    expect(differences).toBeGreaterThan(0);
  });
});
