import type { PlayerAction } from '../core/types';
import type { Replay } from './replay-types';
export declare class ReplayRecorder {
    private inputs;
    private seed;
    private rulesetVersion;
    private cityWidth;
    private cityHeight;
    constructor(seed: number, rulesetVersion: string, cityWidth: number, cityHeight: number);
    recordTick(tick: number, actions: PlayerAction[]): void;
    toReplay(endTick: number, hmac: string): Replay;
    getInputsJson(): string;
}
