import type { PlayerAction, SimulationState, Ruleset, ActionResult } from '../core/types';
import { TrackManager } from '../railway/track';
import { StationManager } from '../railway/station';
import { LineManager } from '../railway/line';
import { TrainManager } from '../railway/train';

export class ActionHandler {
  /** Process a single player action */
  static handle(state: SimulationState, action: PlayerAction, ruleset: Ruleset): ActionResult {
    console.log('[AH] handle |', action.type, '| tick:', state.tick);
    if (state.gameOver) {
      console.warn('[AH] rejected - game over');
      return { success: false, error: 'Game is over' };
    }

    let result: ActionResult;
    switch (action.type) {
      case 'BUILD_TRACK':
        result = TrackManager.build(state, action.from, action.to, ruleset);
        break;
      case 'BUILD_STATION':
        result = StationManager.build(state, action.pos, ruleset);
        break;
      case 'REMOVE_TRACK':
        result = TrackManager.remove(state, action.trackId);
        break;
      case 'REMOVE_STATION':
        result = StationManager.remove(state, action.stationId);
        break;
      case 'RENAME_STATION':
        result = StationManager.rename(state, action.stationId, action.newName);
        break;
      case 'CREATE_LINE':
        result = LineManager.create(state, action.stationIds, action.name, action.color, ruleset);
        break;
      case 'MODIFY_LINE':
        result = LineManager.modify(state, action.lineId, action.stationIds, action.name, action.color);
        break;
      case 'DELETE_LINE':
        result = LineManager.delete(state, action.lineId);
        break;
      case 'ADD_TRAIN':
        result = TrainManager.addTrain(state, action.lineId, action.tier, ruleset);
        break;
      case 'REMOVE_TRAIN':
        result = TrainManager.removeTrain(state, action.lineId);
        break;
      default:
        result = { success: false, error: 'Unknown action type' };
    }

    if (result.success) {
      console.log('[AH] OK |', action.type, '| funds:', state.economy.funds);
    } else {
      console.warn('[AH] FAIL |', action.type, '|', result.error);
    }
    return result;
  }

  /** Process multiple actions for a tick */
  static handleAll(
    state: SimulationState,
    actions: PlayerAction[],
    ruleset: Ruleset,
  ): ActionResult[] {
    if (actions.length > 0) {
      console.log('[AH] handleAll |', actions.length, 'action(s) | tick:', state.tick);
    }
    return actions.map((action) => ActionHandler.handle(state, action, ruleset));
  }
}
