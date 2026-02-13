import type { SimulationState, Ruleset, TickInput } from '../core/types';
export declare class GameLoop {
    private rng;
    private ruleset;
    private demandModel;
    constructor(seed: number, ruleset: Ruleset, state: SimulationState);
    processTick(state: SimulationState, input?: TickInput): void;
    private updateCongestionMetrics;
}
