"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ActionHandler = void 0;
const track_1 = require("../railway/track");
const station_1 = require("../railway/station");
const line_1 = require("../railway/line");
const train_1 = require("../railway/train");
class ActionHandler {
    static handle(state, action, ruleset) {
        console.log('[AH] handle |', action.type, '| tick:', state.tick);
        if (state.gameOver) {
            console.warn('[AH] rejected - game over');
            return { success: false, error: 'Game is over' };
        }
        let result;
        switch (action.type) {
            case 'BUILD_TRACK':
                result = track_1.TrackManager.build(state, action.from, action.to, ruleset);
                break;
            case 'BUILD_STATION':
                result = station_1.StationManager.build(state, action.pos, ruleset);
                break;
            case 'REMOVE_TRACK':
                result = track_1.TrackManager.remove(state, action.trackId);
                break;
            case 'REMOVE_STATION':
                result = station_1.StationManager.remove(state, action.stationId);
                break;
            case 'CREATE_LINE':
                result = line_1.LineManager.create(state, action.stationIds, action.name, action.color, ruleset);
                break;
            case 'MODIFY_LINE':
                result = line_1.LineManager.modify(state, action.lineId, action.stationIds);
                break;
            case 'ADD_TRAIN':
                result = train_1.TrainManager.addTrain(state, action.lineId, ruleset);
                break;
            case 'REMOVE_TRAIN':
                result = train_1.TrainManager.removeTrain(state, action.lineId);
                break;
            default:
                result = { success: false, error: 'Unknown action type' };
        }
        if (result.success) {
            console.log('[AH] OK |', action.type, '| funds:', state.economy.funds);
        }
        else {
            console.warn('[AH] FAIL |', action.type, '|', result.error);
        }
        return result;
    }
    static handleAll(state, actions, ruleset) {
        if (actions.length > 0) {
            console.log('[AH] handleAll |', actions.length, 'action(s) | tick:', state.tick);
        }
        return actions.map((action) => ActionHandler.handle(state, action, ruleset));
    }
}
exports.ActionHandler = ActionHandler;
//# sourceMappingURL=action-handler.js.map