import type { SimulationState, Ruleset } from '../core/types';
export declare class TrustManager {
    static updateTrust(state: SimulationState, ruleset: Ruleset): void;
    static checkLoseCondition(state: SimulationState, ruleset: Ruleset): string | null;
}
