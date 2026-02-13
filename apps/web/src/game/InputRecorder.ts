import type { PlayerAction, TickInput } from '@metro/sim';
import { ReplayRecorder } from '@metro/sim';

/**
 * Records player inputs during gameplay for replay generation.
 */
export class InputRecorder {
  private recorder: ReplayRecorder;
  private pendingActions: PlayerAction[] = [];

  constructor(seed: number, rulesetVersion: string, cityWidth: number, cityHeight: number) {
    this.recorder = new ReplayRecorder(seed, rulesetVersion, cityWidth, cityHeight);
  }

  /** Queue an action for the current tick */
  addAction(action: PlayerAction): void {
    this.pendingActions.push(action);
  }

  /** Flush pending actions for the given tick */
  flushTick(tick: number): TickInput | undefined {
    if (this.pendingActions.length === 0) return undefined;

    const actions = [...this.pendingActions];
    this.pendingActions = [];
    this.recorder.recordTick(tick, actions);
    return { tick, actions };
  }

  /** Get the replay recorder for final replay generation */
  getRecorder(): ReplayRecorder {
    return this.recorder;
  }
}
