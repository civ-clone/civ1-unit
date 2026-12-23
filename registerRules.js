"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.register = void 0;
const action_1 = require("./Rules/Unit/action");
const activate_1 = require("./Rules/Unit/activate");
const battleStrength_1 = require("./Rules/Unit/battleStrength");
const Requirements_1 = require("./Requirements");
const RuleSets_1 = require("./RuleSets");
const RuleSet_1 = require("@civ-clone/core-rule/RuleSet");
const build_1 = require("./Rules/City/build");
const buildCost_1 = require("./Rules/City/buildCost");
const buildingComplete_1 = require("./Rules/City/buildingComplete");
const canJoinCity_1 = require("./Rules/Unit/canJoinCity");
const canStow_1 = require("./Rules/Unit/canStow");
const captured_1 = require("./Rules/City/captured");
const created_1 = require("./Rules/City/created");
const created_2 = require("./Rules/Unit/created");
const defeated_1 = require("./Rules/Unit/defeated");
const destroyed_1 = require("./Rules/Unit/destroyed");
const detonated_1 = require("./Rules/Unit/detonated");
const diplomat_1 = require("./Rules/Unit/diplomat");
const expectedMovementCost_1 = require("./Rules/Unit/expectedMovementCost");
const shortStepChance_1 = require("./Rules/Unit/shortStepChance");
const halted_1 = require("./Rules/Unit/halted");
const hold_1 = require("./Rules/City/hold");
const impassable_1 = require("./Rules/Unit/impassable");
const lostAtSea_1 = require("./Rules/Unit/lostAtSea");
const moved_1 = require("./Rules/Unit/moved");
const mayBePillaged_1 = require("@civ-clone/base-unit-action-pillage/lib/mayBePillaged");
const pillageTarget_1 = require("@civ-clone/base-unit-action-pillage/lib/pillageTarget");
const freeRailroadMove_1 = require("./Rules/Unit/freeRailroadMove");
const movementCost_1 = require("./Rules/Unit/movementCost");
const action_2 = require("./Rules/Player/action");
const stowed_1 = require("./Rules/Unit/stowed");
const strength_1 = require("./Rules/Unit/strength");
const tradeRouteEstablished_1 = require("./Rules/Unit/tradeRouteEstablished");
const traits_1 = require("./Rules/Unit/traits");
const transferred_1 = require("./Rules/Unit/transferred");
const turnEnd_1 = require("./Rules/Player/turnEnd");
const yield_1 = require("./Rules/Unit/yield");
const unsupported_1 = require("./Rules/Unit/unsupported");
const validateMove_1 = require("./Rules/Unit/validateMove");
const core_game_1 = require("@civ-clone/core-game");
const register = (game) => {
    // What each unit type can do (fortify, found cities, ignore zones of control...), first, so that no rule registered
    //  below can be asked about a unit before its traits are declared.
    game.rules.register(...(0, traits_1.default)());
    game.rules.register(...(0, action_1.default)(game.cityNames, game.cities, game.rules, game.tileImprovements, game.unitImprovements, game.units, game.terrainFeatures, game.transports, game.turn, game.interactions, game.workedTiles, game.pathFinders, game.strategyNotes, game.cityGrowth, game.landMasses, game.cityBuilds, game.cityImprovements, game.playerResearch, game.playerTreasuries, game.strategies, game.engine, game.playerGovernments), ...(0, activate_1.default)(game.unitImprovements), (0, build_1.navalNeedsCoastRule)());
    // Which units a city may build, from the entries in `Requirements`: their rules land where the build rules always
    //  were, between the rules above and below, so nothing else moves in the order rules run (civ-clone/web-renderer#37).
    game.requirements.add((0, build_1.deriveBuildRules)(game.playerResearch), ...Requirements_1.buildRequirements);
    game.requirements.add(null, ...Requirements_1.describedRequirements);
    // Units going obsolete, as a set a new game can switch off (civ-clone/web-renderer#158): with it off, a city can go
    //  on building Phalanxes after Gunpowder. A set of its own for each game, as a game may add to its sets.
    game.ruleSets.register(new RuleSet_1.default(RuleSets_1.OBSOLESCENCE, ...Requirements_1.obsoletedBy.map((entry) => entry.id)));
    game.rules.register(...(0, buildCost_1.default)(), ...(0, buildingComplete_1.default)(game.cityGrowth, game.clients, game.cities, game.unitImprovements, game.engine, game.rules), ...(0, hold_1.default)(game.cityGrowth, game.difficulty, game.rules), ...(0, created_1.default)(game.cityBuilds, game.clients, game.units, game.rules, game.tileImprovements), ...(0, canJoinCity_1.default)(game.cityGrowth), ...(0, canStow_1.default)(), ...(0, captured_1.default)(game.cities, game.units, game.cityGrowth, game.playerWorlds), ...(0, created_2.default)(game.units, game.engine), ...(0, defeated_1.default)(game.cities, game.rules, game.tileImprovements, game.units, game.engine), ...(0, destroyed_1.default)(game.units, game.unitImprovements, game.engine, game.transports, game.unitLosses), ...(0, detonated_1.default)(game.cities, game.cityImprovements, game.cityGrowth, game.rules, game.units, game.engine, game.rng, game.tileImprovements), ...(0, expectedMovementCost_1.default)(), ...(0, shortStepChance_1.default)(), ...(0, impassable_1.default)(game.interactions, game.tileImprovements, game.workedTiles, game.rules), ...(0, halted_1.default)(game.engine), ...(0, lostAtSea_1.default)(game.engine, game.unitLosses, game.transports), ...(0, moved_1.default)(game.transports, game.rules, game.rng, game.engine, game.cities, game.turn, game.interactions, game.units), ...(0, movementCost_1.default)(game.tileImprovements, game.transports, game.rules), ...(0, freeRailroadMove_1.default)(game.clients, game.strategyNotes), ...(0, action_2.default)(game.units), 
    // What a pillage takes, in v474.05's order, and never what can't be pillaged (civ-clone/web-renderer#1061).
    (0, pillageTarget_1.default)('civ1-unit', (0, mayBePillaged_1.default)(game.rules, action_1.pillageable), action_1.pillageOrder), ...(0, stowed_1.default)(game.rules, game.turn, game.units), ...(0, diplomat_1.default)(game.cityBuilds, game.cityImprovements, game.cities, game.interactions, game.playerResearch, game.playerTreasuries, game.rules, game.turn, game.engine, game.rng), ...(0, transferred_1.default)(game.unitImprovements, game.engine, game.strategyNotes, game.rules), ...(0, tradeRouteEstablished_1.default)(game.tradeRoutes, game.playerTreasuries, game.playerResearch, game.landMasses, game.engine), ...(0, turnEnd_1.default)(game.units, game.cities, game.transports, game.strategyNotes, game.rules), ...(0, battleStrength_1.default)(game.difficulty, game.clients), ...(0, strength_1.default)(game.cities, game.cityImprovements, game.unitImprovements, game.tileImprovements), ...(0, yield_1.default)(game.unitImprovements, game.rules, game.transports), ...(0, unsupported_1.default)(game.engine), ...(0, validateMove_1.default)(game.rng));
};
exports.register = register;
// The plugin loader imports each package for this side effect. Until it passes
// a `Game` of its own, dropping it would produce a game with silently absent
// rules — no error, just wrong behaviour.
(0, exports.register)(core_game_1.defaultGame);
exports.default = exports.register;
//# sourceMappingURL=registerRules.js.map