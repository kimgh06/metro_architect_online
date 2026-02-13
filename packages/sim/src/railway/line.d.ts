import type { SimulationState, Ruleset, ActionResult } from '../core/types';
export declare class LineManager {
    static create(state: SimulationState, stationIds: string[], name: string, color: string, ruleset: Ruleset): ActionResult;
    static modify(state: SimulationState, lineId: string, stationIds: string[]): ActionResult;
    private static findTrackBetween;
}
