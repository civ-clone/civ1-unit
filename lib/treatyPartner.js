"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.treatyPartner = void 0;
const TileImprovements_1 = require("@civ-clone/civ1-world/TileImprovements");
const Types_1 = require("../Types");
const NonCombatant_1 = require("@civ-clone/base-unit-trait-non-combatant/NonCombatant");
const treatyLevel_1 = require("@civ-clone/base-diplomacy/lib/treatyLevel");
const traits_1 = require("@civ-clone/core-unit/traits");
const TileOwner_1 = require("@civ-clone/core-territory/TileOwner");
/**
 * The player `unit` has a peace treaty with whose land `tile` is, or `null`:
 * an improved tile (irrigation, a mine, a road or a railroad) one of that
 * player's cities is working, and a land unit that isn't a `NonCombatant` (a
 * Diplomat or a Caravan). Moving onto or pillaging such a tile breaks the treaty
 * (civ-clone/web-renderer#287).
 *
 * v474.05 keeps a map of who owns each tile (a city's radius when it's
 * founded, and every tile a city works, until a foreign unit steps on it):
 * here a tile counts while it's worked. In a game with borders (core-territory,
 * the Culture add-on), every tile a player holds is their land, improved or
 * not, as v474.05's map meant, sea as well as land, and a ship trespasses on it
 * as a land unit does.
 */
const treatyPartner = (unit, tile, interactionRegistry, tileImprovementRegistry, workedTileRegistry, holderOf = TileOwner_1.holderOf) => {
    const onLand = (0, traits_1.isA)(unit, Types_1.Land);
    if ((!onLand && !(0, traits_1.isA)(unit, Types_1.Naval)) || unit.hasTrait(NonCombatant_1.default)) {
        return null;
    }
    const holder = holderOf(tile);
    // Without borders, a ship trespasses on nobody's.
    if (holder === null && !onLand) {
        return null;
    }
    const workedTile = holder === null ? workedTileRegistry.getByTile(tile) : null;
    if (holder === null && workedTile === null) {
        return null;
    }
    const partner = holder !== null && holder !== void 0 ? holder : workedTile.city().player();
    if (partner === unit.player() ||
        !(0, treatyLevel_1.hasTreatyLevel)({ interactionRegistry }, unit.player(), partner, treatyLevel_1.TreatyLevel.Peace) ||
        (holder === null &&
            !tileImprovementRegistry
                .getByTile(tile)
                .some((improvement) => [TileImprovements_1.Irrigation, TileImprovements_1.Mine, TileImprovements_1.Railroad, TileImprovements_1.Road].some((Improvement) => improvement instanceof Improvement)))) {
        return null;
    }
    return partner;
};
exports.treatyPartner = treatyPartner;
exports.default = exports.treatyPartner;
//# sourceMappingURL=treatyPartner.js.map