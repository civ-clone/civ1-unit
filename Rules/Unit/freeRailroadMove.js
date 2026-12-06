"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const ClientRegistry_1 = require("@civ-clone/core-client/ClientRegistry");
const StrategyNoteRegistry_1 = require("@civ-clone/core-strategy/StrategyNoteRegistry");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const FreeRailroadMove_1 = require("../FreeRailroadMove");
const RuleIds_1 = require("../../RuleIds");
const BuildRoute_1 = require("@civ-clone/base-unit-action-build-route/BuildRoute");
const GoTo_1 = require("@civ-clone/base-unit-action-goto/GoTo");
const isHuman_1 = require("@civ-clone/civ1-difficulty/isHuman");
/**
 * v474.05 moves for nothing along a railroad only the human's units moved by hand (`CONTROL.C`, the move:
 * `civ == civnow && U.goto_x == -1`, civ-clone/web-renderer#1134). A unit is following an order of its own while it
 * has the path of a GoTo or of a road or railroad order (`road-to`, `railroad-to`) noted. Its own rule, so a rule set
 * can supersede it to give everyone free railroads.
 */
const getRules = (clientRegistry = ClientRegistry_1.instance, strategyNoteRegistry = StrategyNoteRegistry_1.instance) => [
    new FreeRailroadMove_1.default(RuleIds_1.RAILROAD_BY_HAND_RULE, new Effect_1.default((unit) => (0, isHuman_1.default)(unit.player(), clientRegistry) &&
        strategyNoteRegistry.getByKey((0, GoTo_1.generateKey)(unit)) === undefined &&
        strategyNoteRegistry.getByKey((0, BuildRoute_1.generateKey)(unit)) === undefined)),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=freeRailroadMove.js.map