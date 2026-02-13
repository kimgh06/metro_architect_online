import type { PlayerAction, SimulationState, Ruleset, ActionResult } from '../core/types';
export declare class ActionHandler {
    static handle(state: SimulationState, action: PlayerAction, ruleset: Ruleset): ActionResult;
    static handleAll(state: SimulationState, actions: PlayerAction[], ruleset: Ruleset): ActionResult[];
}
