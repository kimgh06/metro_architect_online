"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ZONE_NAMES = void 0;
exports.isOriginZone = isOriginZone;
exports.isDestinationZone = isDestinationZone;
exports.ZONE_NAMES = {
    R: 'Residential',
    C: 'Commercial',
    I: 'Industrial',
    empty: 'Empty',
};
function isOriginZone(zone) {
    return zone === 'R';
}
function isDestinationZone(zone) {
    return zone === 'C' || zone === 'I';
}
//# sourceMappingURL=zone.js.map