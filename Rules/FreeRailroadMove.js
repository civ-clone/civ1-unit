"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.FreeRailroadMove = void 0;
const Rule_1 = require("@civ-clone/core-rule/Rule");
/**
 * Whether `unit`'s move (`action`) along a railroad is free, where the railroad's `MovementCost` rule otherwise makes
 * it so (civ-clone/web-renderer#1134). Any rule that answers `false` makes it cost a road move, and a rule answering
 * `true` can't undo that: a rule set gives free movement to whom another refuses it by superseding the refusal. With no
 * rules, every move along a railroad is free.
 */
class FreeRailroadMove extends Rule_1.default {
}
exports.FreeRailroadMove = FreeRailroadMove;
exports.default = FreeRailroadMove;
//# sourceMappingURL=FreeRailroadMove.js.map