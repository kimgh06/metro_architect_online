import type { SimulationState, Ruleset, ActionResult } from '../core/types';
export declare class TrainManager {
    static addTrain(state: SimulationState, lineId: string, ruleset: Ruleset): ActionResult;
    static removeTrain(state: SimulationState, lineId: string): ActionResult;
    static tickTrains(state: SimulationState, ruleset: Ruleset): number;
    static totalTrains(state: SimulationState): number;
}
