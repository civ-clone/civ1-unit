"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.freeRailroadMove = void 0;
const RuleRegistry_1 = require("@civ-clone/core-rule/RuleRegistry");
const FreeRailroadMove_1 = require("../Rules/FreeRailroadMove");
/**
 * Whether no `FreeRailroadMove` rule refuses `unit` free movement for `action` along a railroad
 * (civ-clone/web-renderer#1134). Asked by every railroad's `MovementCost` rule, civ1-enhanced's too.
 */
const freeRailroadMove = (unit, action, ruleRegistry = RuleRegistry_1.instance) => ruleRegistry
    .process(FreeRailroadMove_1.default, unit, action)
    .every((free) => free);
exports.freeRailroadMove = freeRailroadMove;
exports.default = exports.freeRailroadMove;
//# sourceMappingURL=freeRailroadMove.js.map