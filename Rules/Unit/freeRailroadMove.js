"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const ClientRegistry_1 = require("@civ-clone/core-client/ClientRegistry");
const StrategyNoteRegistry_1 = require("@civ-clone/core-strategy/StrategyNoteRegistry");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const FreeRailroadMove_1 = require("../FreeRailroadMove");
const RuleIds_1 = require("../../RuleIds");
const RouteStep_1 = require("@civ-clone/simple-world-path/RouteStep");
const Automate_1 = require("@civ-clone/base-unit-action-automate/Automate");
const BuildRoute_1 = require("@civ-clone/base-unit-action-build-route/BuildRoute");
const Explore_1 = require("@civ-clone/base-unit-action-explore/Explore");
const GoTo_1 = require("@civ-clone/base-unit-action-goto/GoTo");
const isHuman_1 = require("@civ-clone/civ1-difficulty/isHuman");
/**
 * v474.05 moves for nothing along a railroad only the human's units moved by hand (`CONTROL.C`, the move:
 * `civ == civnow && U.goto_x == -1`, civ-clone/web-renderer#1134). A step follows an order when it goes to the next
 * square of the path a GoTo or a road or railroad order (`road-to`, `railroad-to`) has noted: a note can outlive an
 * order called off, and a step elsewhere is by hand. A step of a route being searched for (the path finder's
 * `RouteStep`) is never by hand either, so it is costed as it will be moved (civ-clone/web-renderer#1627): a route is
 * followed under one of those orders, or by a unit left to explore or to work the land by itself, which v474.05 has no
 * order for and which is no more moved by hand, so a unit with either of those orders noted pays too. Its own rule, so a rule set can supersede it to give everyone free railroads.
 */
const getRules = (clientRegistry = ClientRegistry_1.instance, strategyNoteRegistry = StrategyNoteRegistry_1.instance) => [
    new FreeRailroadMove_1.default(RuleIds_1.RAILROAD_BY_HAND_RULE, new Effect_1.default((unit, action) => {
        var _a, _b, _c;
        const goTo = (_a = strategyNoteRegistry
            .getByKey((0, GoTo_1.generateKey)(unit))) === null || _a === void 0 ? void 0 : _a.value(), route = (_c = (_b = strategyNoteRegistry
            .getByKey((0, BuildRoute_1.generateKey)(unit))) === null || _b === void 0 ? void 0 : _b.value()) === null || _c === void 0 ? void 0 : _c.path;
        return ((0, isHuman_1.default)(unit.player(), clientRegistry) &&
            !(action instanceof RouteStep_1.default) &&
            ![Automate_1.generateKey, Explore_1.generateKey].some((key) => strategyNoteRegistry.getByKey(key(unit)) !== undefined) &&
            ![goTo, route].some((path) => (path === null || path === void 0 ? void 0 : path[0]) === action.to()));
    })),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=freeRailroadMove.js.map