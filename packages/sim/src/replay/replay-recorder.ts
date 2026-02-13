import type { TickInput, PlayerAction } from '../core/types';
import type { Replay } from './replay-types';

/**
 * Records player inputs for replay generation.
 * Used on the client side during gameplay.
 */
export class ReplayRecorder {
  private inputs: TickInput[] = [];
  private seed: number;
  private rulesetVersion: string;
  private cityWidth: number;
  private cityHeight: number;

  constructor(seed: number, rulesetVersion: string, cityWidth: number, cityHeight: number) {
    this.seed = seed;
    this.rulesetVersion = rulesetVersion;
    this.cityWidth = cityWidth;
    this.cityHeight = cityHeight;
  }

  /** Record actions for a specific tick */
  recordTick(tick: number, actions: PlayerAction[]): void {
    if (actions.length > 0) {
      this.inputs.push({ tick, actions });
    }
  }

  /** Generate the replay object (hmac will be set by caller) */
  toReplay(endTick: number, hmac: string): Replay {
    return {
      formatVersion: '1.0.0',
      seed: this.seed,
      rulesetVersion: this.rulesetVersion,
      cityWidth: this.cityWidth,
      cityHeight: this.cityHeight,
      inputs: [...this.inputs],
      endTick,
      hmac,
    };
  }

  /** Get inputs as JSON string (for HMAC computation) */
  getInputsJson(): string {
    return JSON.stringify(this.inputs);
  }
}
