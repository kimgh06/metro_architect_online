import type { GridPos, SimulationState, Ruleset, ActionResult } from '../core/types';
export declare class TrackManager {
    static calculateCost(from: GridPos, to: GridPos, ruleset: Ruleset): number;
    static totalLength(state: SimulationState): number;
    static build(state: SimulationState, from: GridPos, to: GridPos, ruleset: Ruleset): ActionResult;
    static remove(state: SimulationState, trackId: string): ActionResult;
}
