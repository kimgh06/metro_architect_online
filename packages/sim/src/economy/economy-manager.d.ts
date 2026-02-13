import type { SimulationState, Ruleset } from '../core/types';
export declare class EconomyManager {
    static processTurn(state: SimulationState, ruleset: Ruleset): void;
    static estimateMaintenance(state: SimulationState, ruleset: Ruleset): number;
}
