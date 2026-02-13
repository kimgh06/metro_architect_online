"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.loadRuleset = loadRuleset;
exports.gridDistance = gridDistance;
exports.euclideanDistance = euclideanDistance;
const ruleset_json_1 = __importDefault(require("./ruleset.json"));
function loadRuleset() {
    return ruleset_json_1.default;
}
function gridDistance(x1, y1, x2, y2) {
    return (Math.abs(x2 - x1) + Math.abs(y2 - y1)) * 100;
}
function euclideanDistance(x1, y1, x2, y2) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    return Math.trunc(Math.sqrt(dx * dx + dy * dy) * 100);
}
//# sourceMappingURL=constants.js.map