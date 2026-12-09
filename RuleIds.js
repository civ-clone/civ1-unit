"use strict";
// The ids of this package's rules that another package is expected to name (civ-clone/web-renderer#954): a set that
//  supersedes one, or a host that switches or describes it. Imported, a rename breaks the other package's build.
Object.defineProperty(exports, "__esModule", { value: true });
exports.REPEAT_UNIT_RULE = exports.FIRST_BUILD_DEFENDER_RULE = exports.DIFFICULTY_BATTLE_STRENGTH_RULE = exports.CITY_SQUARE_WORK_RULE = exports.RAILROAD_BY_HAND_RULE = exports.RAILROAD_MOVEMENT_RULE = exports.NO_RAILROAD_IN_CITIES_RULE = exports.SENATE_RULE = exports.SETTLERS_SHRINK_CITY_RULE = exports.CHIEFTAIN_SETTLERS_RULE = exports.START_AFRESH_RULE = exports.HALVE_CITIES_RULE = exports.NOTHING_FOUND_RULE = exports.STEAL_RULE = void 0;
/** A Diplomat steals the first advance it can, walking v474.05's list of advances from a random one. */
exports.STEAL_RULE = 'civ1-unit:unit/technology-stolen/steal';
/** A Diplomat that finds nothing to steal says so: `city:no-technology-found`, with the city and the thief. */
exports.NOTHING_FOUND_RULE = 'civ1-unit:unit/technology-stolen/nothing-found';
/** Every city near a nuclear detonation loses half its size, SDI Defense or not. */
exports.HALVE_CITIES_RULE = 'civ1-unit:unit/detonated/halve-cities';
/** A unit that changes sides arrives as a new unit would: not a veteran, not fortified, with no moves. */
exports.START_AFRESH_RULE = 'civ1-unit:unit/transferred/start-afresh';
/** On Chieftain, a size-1 city does not complete Settlers until it grows (civ-clone/web-renderer#959). */
exports.CHIEFTAIN_SETTLERS_RULE = 'civ1-unit:city/hold/chieftain-settlers';
/**
 * Settlers cost their city a citizen. One of size 1 is removed, and the Settlers stay on its square, unless it is its
 * player's only city, which keeps its citizen (civ-clone/web-renderer#959).
 */
exports.SETTLERS_SHRINK_CITY_RULE = 'civ1-unit:city/building-complete/settlers-shrink-city';
/**
 * A Republic's or Democracy's Senate won't let its player break a treaty (v474.05 `F0_29f3_0c9e`,
 * civ-clone/web-renderer#133).
 */
exports.SENATE_RULE = 'civ1-unit:player/senate-intervenes';
/**
 * No Railroad on a city's square: v474.05 refuses one there (`CONTROL.C`, the 'r' command, `fz & 1`,
 * civ-clone/web-renderer#1029). A `BuildOnCitySquare` rule.
 */
exports.NO_RAILROAD_IN_CITIES_RULE = 'civ1-unit:tile-improvement/build-on-city-square/no-railroad';
/**
 * A land unit moves for nothing from a square with a Railroad to one with a Road, as v474.05's does (`CONTROL.C`, the
 * move: the square left has the railroad, both have the road), so a train runs into a city that has none
 * (civ-clone/web-renderer#1029). A `MovementCost` rule.
 */
exports.RAILROAD_MOVEMENT_RULE = 'civ1-unit:unit/movement-cost/railroad';
/**
 * Free movement along a railroad only for the human's units moved by hand, as v474.05 gives it (`CONTROL.C`, the move:
 * `civ == civnow && U.goto_x == -1`): a computer player's unit, or one following a GoTo or a route order, pays a road
 * move (civ-clone/web-renderer#1134). A `FreeRailroadMove` rule.
 */
exports.RAILROAD_BY_HAND_RULE = 'civ1-unit:unit/free-railroad-move/human-by-hand';
/** Settlers stop the work on a new city's square that may not be done there (civ-clone/web-renderer#1135). */
exports.CITY_SQUARE_WORK_RULE = 'civ1-unit:city/created/city-square-work';
/**
 * The difficulty level's handicaps in battle, as v474.05 gives them (`BATTLE.C` `battle()`): on Chieftain and Warlord a
 * computer player's attack on the human is halved, and on Chieftain the human's attacks are doubled
 * (civ-clone/web-renderer#174). A `BattleStrength` rule.
 */
exports.DIFFICULTY_BATTLE_STRENGTH_RULE = 'civ1-unit:unit/battle-strength/difficulty';
/**
 * A person's new city starts on a defender, as v474.05's first build does (`CITY.C` ~113-118): Militia, Musketeers with
 * Gunpowder, Riflemen with Conscription (civ-clone/web-renderer#1813).
 */
exports.FIRST_BUILD_DEFENDER_RULE = 'civ1-unit:city/created/first-build-defender';
/**
 * A person's city that finishes a unit starts another of the same, whatever it is, as v474.05's does (`CITYMGT.C`
 * ~583-665, civ-clone/web-renderer#1813).
 */
exports.REPEAT_UNIT_RULE = 'civ1-unit:city/building-complete/repeat-unit';
//# sourceMappingURL=RuleIds.js.map