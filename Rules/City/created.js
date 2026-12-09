"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = exports.FIRST_BUILD_DEFENDER_RULE = exports.CITY_SQUARE_WORK_RULE = exports.defenders = void 0;
const CityBuildRegistry_1 = require("@civ-clone/core-city-build/CityBuildRegistry");
const ClientRegistry_1 = require("@civ-clone/core-client/ClientRegistry");
const RuleIds_1 = require("../../RuleIds");
Object.defineProperty(exports, "CITY_SQUARE_WORK_RULE", { enumerable: true, get: function () { return RuleIds_1.CITY_SQUARE_WORK_RULE; } });
Object.defineProperty(exports, "FIRST_BUILD_DEFENDER_RULE", { enumerable: true, get: function () { return RuleIds_1.FIRST_BUILD_DEFENDER_RULE; } });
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
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Priorities_1 = require("@civ-clone/core-rule/Priorities");
const isHuman_1 = require("@civ-clone/civ1-difficulty/isHuman");
// What a person's new city builds first, best first (civ-clone/web-renderer#691, #1813). v474.05 `CITY.C`, as the city
//  is founded:
//
//  ```c
//  townbuf[city].production = UTYPE_MILITIA;
//  if (has_tech(player, 34)) {
//      townbuf[city].production = UTYPE_MUSKETEERS;
//  }
//  if (has_tech(player, 64)) {
//      townbuf[city].production = UTYPE_RIFLEMEN;
//  }
//  ```
//
//  Advance 34 is Gunpowder and 64 Conscription. Gunpowder makes the Warrior obsolete and Conscription the Musketman
//  (`Requirements`), so while units go obsolete (`OBSOLESCENCE`) only one of these can be built at a time, as there.
//  Without that, the best of them is taken, as v474.05's last assignment is.
exports.defenders = [Units_1.Rifleman, Units_1.Musketman, Units_1.Warrior];
// The improvement each terrain job builds, by the `Busy` rule its Settlers are given.
const jobs = [
    [BuildingFortress_1.default, TileImprovements_1.Fortress],
    [BuildingIrrigation_1.default, TileImprovements_1.Irrigation],
    [BuildingMine_1.default, TileImprovements_1.Mine],
    [BuildingRailroad_1.default, TileImprovements_1.Railroad],
    [BuildingRoad_1.default, TileImprovements_1.Road],
];
const getRules = (cityBuildRegistry = CityBuildRegistry_1.instance, clientRegistry = ClientRegistry_1.instance, unitRegistry = UnitRegistry_1.instance, ruleRegistry = RuleRegistry_1.instance, tileImprovementRegistry = TileImprovementRegistry_1.instance) => [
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
    // A person's new city starts on the defender it can build (`defenders`, above), even with a unit already in it, as
    //  v474.05's first build is (civ-clone/web-renderer#691, #1813). A computer player's city has its own choice
    //  instead: v474.05 replaces the defender with `find_slot` (`CITY.C`, `townbuf[city].production =
    //  find_slot(player, city);`), which its own client makes here. Low, so after the ruleset has given the city its
    //  build.
    RuleIds_1.FIRST_BUILD_DEFENDER_RULE, new Priorities_1.Low(), new Criterion_1.default((city) => (0, isHuman_1.default)(city.player(), clientRegistry)), new Effect_1.default((city) => {
        // Looked for here, not in a criterion: every `Created` rule's criteria are checked before any effect runs, so
        //  the build the ruleset registers in its own `Created` rule (civ1-city's `register-city-build`) isn't there
        //  yet when they are. A ruleset without one (a test's, say) gives the city nothing to choose.
        const [cityBuild] = cityBuildRegistry.filter((cityBuild) => cityBuild.city() === city);
        if (!cityBuild || cityBuild.building() !== null) {
            return;
        }
        const available = cityBuild
            .available()
            .map((buildItem) => buildItem.item()), defender = exports.defenders.find((UnitType) => available.includes(UnitType));
        if (!defender) {
            return;
        }
        cityBuild.build(defender);
    })),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=created.js.map