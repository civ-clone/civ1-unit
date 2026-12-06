"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = exports.CITY_SQUARE_WORK_RULE = exports.defenders = void 0;
const BuildPreferencesRegistry_1 = require("@civ-clone/core-city-build/BuildPreferencesRegistry");
const CityBuildRegistry_1 = require("@civ-clone/core-city-build/CityBuildRegistry");
const Units_1 = require("../../Units");
const TileImprovements_1 = require("@civ-clone/civ1-world/TileImprovements");
const RuleRegistry_1 = require("@civ-clone/core-rule/RuleRegistry");
const UnitRegistry_1 = require("@civ-clone/core-unit/UnitRegistry");
const BuildOnCitySquare_1 = require("../BuildOnCitySquare");
const BuildingFortress_1 = require("@civ-clone/base-unit-action-build-fortress/Rules/BuildingFortress");
const BuildingIrrigation_1 = require("@civ-clone/base-unit-action-build-irrigation/Rules/BuildingIrrigation");
const BuildingMine_1 = require("@civ-clone/base-unit-action-build-mine/Rules/BuildingMine");
const BuildingRailroad_1 = require("@civ-clone/base-unit-action-build-railroad/Rules/BuildingRailroad");
const BuildingRoad_1 = require("@civ-clone/base-unit-action-build-road/Rules/BuildingRoad");
const TileImprovementRegistry_1 = require("@civ-clone/core-tile-improvement/TileImprovementRegistry");
const Created_1 = require("@civ-clone/core-city/Rules/Created");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const RuleIds_1 = require("../../RuleIds");
Object.defineProperty(exports, "CITY_SQUARE_WORK_RULE", { enumerable: true, get: function () { return RuleIds_1.CITY_SQUARE_WORK_RULE; } });
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Priorities_1 = require("@civ-clone/core-rule/Priorities");
// What a new city builds first for a player who asks it to build a defender, best first (civ-clone/web-renderer#691).
exports.defenders = [
    Units_1.MechanizedInfantry,
    Units_1.Rifleman,
    Units_1.Musketman,
    Units_1.Spearman,
    Units_1.Warrior,
];
// The improvement each terrain job builds, by the `Busy` rule its Settlers are given.
const jobs = [
    [BuildingFortress_1.default, TileImprovements_1.Fortress],
    [BuildingIrrigation_1.default, TileImprovements_1.Irrigation],
    [BuildingMine_1.default, TileImprovements_1.Mine],
    [BuildingRailroad_1.default, TileImprovements_1.Railroad],
    [BuildingRoad_1.default, TileImprovements_1.Road],
];
const getRules = (cityBuildRegistry = CityBuildRegistry_1.instance, buildPreferencesRegistry = BuildPreferencesRegistry_1.instance, unitRegistry = UnitRegistry_1.instance, ruleRegistry = RuleRegistry_1.instance, tileImprovementRegistry = TileImprovementRegistry_1.instance) => [
    // Settlers at work on the square a city is founded on stop what may no longer be built there, as they would have
    //  been refused it on a city's square (civ-clone/web-renderer#1135): a Fortress never, and anything a
    //  `BuildOnCitySquare` rule refuses (Civ1's Railroad, unless a rule set supersedes that). They stop too what the
    //  square now has: civ1-city gives a new city a Road, and Irrigation where it can be irrigated, as v474.05 does
    //  (`CITY.C` ~101). v474.05 checks each order every turn, so its work stops too. Anything else is finished. Low, after
    //  the city's own improvements are laid.
    new Created_1.default(RuleIds_1.CITY_SQUARE_WORK_RULE, new Priorities_1.Low(), new Effect_1.default((city) => unitRegistry.getByTile(city.tile()).forEach((unit) => {
        var _a;
        const busy = unit.busy(), [, Improvement] = (_a = jobs.find(([BusyType]) => busy instanceof BusyType)) !== null && _a !== void 0 ? _a : [];
        if (Improvement === undefined ||
            (Improvement !== TileImprovements_1.Fortress &&
                !tileImprovementRegistry
                    .getByTile(city.tile())
                    .some((tileImprovement) => tileImprovement instanceof Improvement) &&
                ruleRegistry
                    .process(BuildOnCitySquare_1.default, city.tile(), Improvement, unit.player())
                    .every((allowed) => allowed))) {
            return;
        }
        unit.setBusy();
        unit.setActive();
    }))),
    new Created_1.default(
    // A new city starts on the best defender it can build, even with a unit already in it, as Civ1's first build would
    //  be, rather than asking (civ-clone/web-renderer#691). Low, so after the ruleset has given the city its build.
    'civ1-unit:city/created/first-build-defender', new Priorities_1.Low(), new Criterion_1.default((city) => buildPreferencesRegistry.get(city.player()).firstBuild), new Effect_1.default((city) => {
        const cityBuild = cityBuildRegistry.getByCity(city), available = cityBuild.available().map((buildItem) => buildItem.item()), defender = exports.defenders.find((UnitType) => available.includes(UnitType));
        if (cityBuild.building() !== null || !defender) {
            return;
        }
        cityBuild.build(defender);
    })),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=created.js.map