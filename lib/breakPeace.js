"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.breakPeace = exports.hasEnemy = void 0;
const Actions_1 = require("../Actions");
const Declarations_1 = require("@civ-clone/library-diplomacy/Declarations");
const Never_1 = require("@civ-clone/core-diplomacy/Expiries/Never");
const UnitRegistry_1 = require("@civ-clone/core-unit/UnitRegistry");
const holds_1 = require("@civ-clone/library-diplomacy/lib/holds");
/** Whether `action` has an enemy: a sneak attack or capture, or a Diplomat stealing or inciting at peace. */
const hasEnemy = (action) => typeof action.enemy === 'function';
exports.hasEnemy = hasEnemy;
// The actions that end a peace and leave no grudge behind.
const noGrudge = [
    Actions_1.SneakCaptureCity,
    Actions_1.SneakMove,
    Actions_1.SneakPillage,
    Actions_1.SneakStealTechnology,
];
/**
 * Ends `unit`'s owner's peace with `action`'s enemy, as `moved`'s `break-peace-treaty` rule does once the action is
 *  done, and as a Diplomat's theft that finds nothing does too (v474.05 declares war before the search, civd
 *  `DIPLOMAT.C` `dip_menu`, civ-clone/web-renderer#972).
 */
const breakPeace = (unit, action, interactionRegistry, ruleRegistry, unitRegistry = UnitRegistry_1.instance) => {
    const enemy = action.enemy(), peaceTreaties = interactionRegistry
        .getByPlayers(unit.player(), enemy)
        .filter((interaction) => interaction instanceof Declarations_1.Peace && interaction.active());
    peaceTreaties.forEach((peaceTreaty) => peaceTreaty.expire(unit.player()));
    // The victim of an attack in peacetime holds a grudge (v474.05's Vendetta flag, OpenCivOne `Segment_29f3.cs`
    //  ~L886-894, `Overlay_22.cs` ~L517), as does the owner of a city incited to revolt (civd `DIPLOMAT.C:189`). Nothing
    //  else leaves one: walking onto or pillaging its land (`CheckPlayerTurn.cs` ~L673 and ~L1687, #287), taking an
    //  empty city (civd `CONTROL.C:871`) and stealing an advance (`DIPLOMAT.C:97`) only end the treaty
    //  (civ-clone/web-renderer#398).
    if (peaceTreaties.length > 0 &&
        !noGrudge.some((ActionType) => action instanceof ActionType) &&
        // A Nuclear unit sent at a square with none of the enemy's units on it attacks nobody (civd `CONTROL.C:826-833`
        //  calls `atom()` with no `accord`): whoever loses units to the blast holds the grudge (`civ1-diplomacy`).
        !(action instanceof Actions_1.SneakNuclearAttack &&
            !unitRegistry
                .getByTile(action.to())
                .some((target) => target.player() === enemy)) &&
        !(0, holds_1.hasVendetta)(enemy, unit.player(), interactionRegistry)) {
        interactionRegistry.register(new Declarations_1.Vendetta(enemy, unit.player(), new Never_1.default(), ruleRegistry));
    }
};
exports.breakPeace = breakPeace;
exports.default = exports.breakPeace;
//# sourceMappingURL=breakPeace.js.map