import type { GridPos, SimulationState, Ruleset, ActionResult } from '../core/types';
export declare class StationManager {
    static build(state: SimulationState, pos: GridPos, ruleset: Ruleset): ActionResult;
    static remove(state: SimulationState, stationId: string): ActionResult;
}
