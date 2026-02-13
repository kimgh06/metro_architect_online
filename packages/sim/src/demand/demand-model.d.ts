import { PRNG } from '../core/prng';
import type { SimulationState, Passenger, Ruleset } from '../core/types';
import { ODMatrix } from './od-matrix';
export declare class DemandModel {
    private odMatrix;
    constructor(odMatrix: ODMatrix);
    generateDemand(state: SimulationState, rng: PRNG, ruleset: Ruleset): Map<string, Passenger[]>;
    private findNearestStation;
}
