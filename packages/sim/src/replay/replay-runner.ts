import { loadRuleset } from '../core/constants';
import { createInitialState } from '../engine/simulation-state';
import { GameLoop } from '../engine/game-loop';
import { ScoreCalculator } from '../scoring/score-calculator';
import type { Replay, ReplayResult } from './replay-types';
import type { TickInput } from '../core/types';

/**
 * Re-runs a replay deterministically to verify its score.
 * Used on the server side for score verification.
 */
export class ReplayRunner {
  run(replay: Replay): ReplayResult {
    try {
      const ruleset = loadRuleset();

      // Validate ruleset version
      if (replay.rulesetVersion !== ruleset.version) {
        return {
          valid: false,
          score: 0,
          totalPassengers: 0,
          endTick: 0,
          gameOverReason: null,
          error: `Ruleset version mismatch: ${replay.rulesetVersion} vs ${ruleset.version}`,
        };
      }

      const state = createInitialState(replay.seed, ruleset);
      const loop = new GameLoop(replay.seed, ruleset, state);

      // Build a map of tick -> inputs for O(1) lookup
      const inputMap = new Map<number, TickInput>();
      for (const input of replay.inputs) {
        inputMap.set(input.tick, input);
      }

      // Run simulation until endTick or game over
      while (state.tick <= replay.endTick && !state.gameOver) {
        const input = inputMap.get(state.tick);
        loop.processTick(state, input);
      }

      const score = ScoreCalculator.calculate(state, ruleset);

      return {
        valid: true,
        score,
        totalPassengers: state.totalProcessedPassengers,
        endTick: state.tick,
        gameOverReason: state.gameOverReason,
      };
    } catch (err) {
      return {
        valid: false,
        score: 0,
        totalPassengers: 0,
        endTick: 0,
        gameOverReason: null,
        error: err instanceof Error ? err.message : 'Unknown error',
      };
    }
  }
}
