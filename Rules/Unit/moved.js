"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const AttackEndsTurn_1 = require("@civ-clone/base-unit-trait-attack-ends-turn/AttackEndsTurn");
const CoastBound_1 = require("@civ-clone/base-unit-trait-coast-bound/CoastBound");
const CityRegistry_1 = require("@civ-clone/core-city/CityRegistry");
const Actions_1 = require("../../Actions");
const Engine_1 = require("@civ-clone/core-engine/Engine");
const InteractionRegistry_1 = require("@civ-clone/core-diplomacy/InteractionRegistry");
const RuleRegistry_1 = require("@civ-clone/core-rule/RuleRegistry");
const TransportRegistry_1 = require("@civ-clone/core-unit-transport/TransportRegistry");
const Turn_1 = require("@civ-clone/core-turn-based-game/Turn");
const UnitRegistry_1 = require("@civ-clone/core-unit/UnitRegistry");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const High_1 = require("@civ-clone/core-rule/Priorities/High");
const LostAtSea_1 = require("@civ-clone/core-unit-transport/Rules/LostAtSea");
const Moved_1 = require("@civ-clone/core-unit/Rules/Moved");
const Sleeping_1 = require("@civ-clone/base-unit-action-sleep/Rules/Sleeping");
const Types_1 = require("../../Types");
const Stowed_1 = require("@civ-clone/base-unit-action-embark/Busy/Stowed");
const sleepAboard_1 = require("../../lib/sleepAboard");
const Declarations_1 = require("@civ-clone/library-diplomacy/Declarations");
const Never_1 = require("@civ-clone/core-diplomacy/Expiries/Never");
const holds_1 = require("@civ-clone/library-diplomacy/lib/holds");
const core_random_1 = require("@civ-clone/core-random");
const getRules = (transportRegistry = TransportRegistry_1.instance, ruleRegistry = RuleRegistry_1.instance, randomNumberGenerator = core_random_1.instance, engine = Engine_1.instance, cityRegistry = CityRegistry_1.instance, 
// No longer used: aircraft fuel is checked at the end of the turn (`Rules/Player/turnEnd`). Kept so the positional
// arguments after it still line up for existing callers.
turn = Turn_1.instance, interactionRegistry = InteractionRegistry_1.instance, unitRegistry = UnitRegistry_1.instance) => {
    // Stows each of `units` aboard `transport`, as `Embark` and `LandAircraft` do, until it is full.
    const collect = (transport, units) => units.forEach((unit) => {
        if (!transport.hasCapacity() || !transport.canStow(unit)) {
            return;
        }
        transport.stow(unit, unit.tile());
        unit.setBusy(new Stowed_1.default());
    }), 
    // The transport's own units on the tile it has just moved onto, that aren't already aboard something.
    unitsToCollect = (transport, tile = transport.tile()) => unitRegistry
        .getByTile(tile)
        .filter((unit) => unit !== transport &&
        unit.player() === transport.player() &&
        !transportRegistry.hasUnit(unit)), 
    // A transport's own move that took it onto a new tile (not one it was carried along on, and not an attack).
    transportMoved = [
        new Criterion_1.default((unit) => unit instanceof Types_1.NavalTransport),
        new Criterion_1.default((unit, action) => action instanceof Actions_1.Move),
        new Criterion_1.default((unit, action) => action.to() === unit.tile()),
    ], isOwnCity = (unit) => { var _a; return ((_a = cityRegistry.getByTile(unit.tile())) === null || _a === void 0 ? void 0 : _a.player()) === unit.player(); };
    return [
        new Moved_1.default('civ1-unit:unit/moved/emit', new Effect_1.default((unit, action) => {
            engine.emit('unit:moved', unit, action);
        })),
        new Moved_1.default('civ1-unit:unit/moved/apply-visibility', new Effect_1.default((unit) => unit.applyVisibility())),
        new Moved_1.default('civ1-unit:unit/moved/end-moves-when-exhausted', new Criterion_1.default((unit) => unit.moves().value() < 0.3), new Effect_1.default((unit) => {
            unit.moves().set(0);
            unit.setActive(false);
        })),
        new Moved_1.default(
        // A transport leaving one of its player's cities takes only the units sentried aboard (`Stowed`, or `Sleeping`
        // as `moved/collect-sleeping` reads it), as in Civ1: the rest have orders of their own there, or none yet, and
        // stay behind (civ-clone/web-renderer#553). At sea, all of its cargo goes with it. So does an aircraft aboard a
        // Carrier, awake or not: one aboard has no orders but to take off, which leaves it (`moved/take-off`).
        'civ1-unit:unit/moved/move-cargo', new Criterion_1.default((unit) => unit instanceof Types_1.NavalTransport), new Criterion_1.default((unit, action) => action instanceof Actions_1.Move), new Criterion_1.default((unit) => unit.hasCargo()), new Effect_1.default((unit, action) => {
            var _a;
            const transport = unit, leftPort = ((_a = cityRegistry.getByTile(action.from())) === null || _a === void 0 ? void 0 : _a.player()) === unit.player();
            transport.cargo().forEach((cargo) => {
                if (leftPort &&
                    !(cargo instanceof Types_1.Air) &&
                    !(cargo.busy() instanceof Stowed_1.default) &&
                    !(cargo.busy() instanceof Sleeping_1.default)) {
                    transport.unload(cargo);
                    return;
                }
                cargo.action(action.forUnit(cargo));
                // A ship that sails on at sea puts every land unit it carries back to sleep, as in v474.05 (CONTROL.C,
                //  `status |= 1`), so one woken aboard doesn't ask for orders until it's picked out again. Not into port:
                //  there v474.05 wakes a sleeping unit an enemy comes beside, which `Stowed` never does, so cargo is left as
                //  it was (civ-clone/web-renderer#1031).
                if ((0, sleepAboard_1.isLandUnitAtSea)(cargo) &&
                    transportRegistry.hasUnit(cargo) &&
                    !(cargo.busy() instanceof Stowed_1.default)) {
                    (0, sleepAboard_1.restow)(cargo);
                }
            });
        })),
        // These two come after `move-cargo`, so a unit collected here isn't also sent along the move just made.
        new Moved_1.default(
        // A Carrier that moves onto its player's aircraft picks them up. Aircraft in a city have landed, so they're only
        // collected there if they are sleeping (`moved/collect-sleeping`).
        'civ1-unit:unit/moved/collect-aircraft', ...transportMoved, new Criterion_1.default((unit) => !isOwnCity(unit)), new Effect_1.default((unit) => collect(unit, unitsToCollect(unit).filter((tileUnit) => tileUnit instanceof Types_1.Air)))),
        new Moved_1.default(
        // A transport that moves into one of its player's cities picks up the units sleeping there, as in Civ1.
        'civ1-unit:unit/moved/collect-sleeping', ...transportMoved, new Criterion_1.default((unit) => isOwnCity(unit)), new Effect_1.default((unit) => collect(unit, unitsToCollect(unit).filter((tileUnit) => tileUnit.busy() instanceof Sleeping_1.default)))),
        new Moved_1.default('civ1-unit:unit/moved/disembark', new Criterion_1.default((unit, action) => action instanceof Actions_1.Disembark), new Effect_1.default((unit) => {
            const manifest = transportRegistry.getByUnit(unit);
            manifest.transport().unload(unit);
            transportRegistry.unregister(manifest);
            // Woken, as a unit that leaves a transport with a plain `Move` is (`moved/take-off`): asleep ashore, nothing
            //  would ever wake it (civ-clone/web-renderer#1109).
            if (unit.busy() instanceof Stowed_1.default) {
                unit.setBusy();
            }
        })),
        new Moved_1.default(
        // A unit can leave its transport with a plain `Move`, keeping its moves (`Disembark` would end its turn): an
        // aircraft taking off from a Carrier, or a unit walking off a ship in a city. Once it has left the transport's tile
        // it is no longer aboard. A Move that takes it along with the transport (`moved/move-cargo`) leaves it on the
        // transport's tile, so doesn't unload it.
        'civ1-unit:unit/moved/take-off', new Criterion_1.default((unit, action) => action instanceof Actions_1.Move), 
        // A `Disembark` is a `Move` too, and `moved/disembark` unloads it. Every rule's criteria are checked before any
        // effect runs, so without this the unit would still look aboard here.
        new Criterion_1.default((unit, action) => !(action instanceof Actions_1.Disembark)), new Criterion_1.default((unit) => transportRegistry.hasUnit(unit)), new Criterion_1.default((unit) => transportRegistry.getByUnit(unit).transport().tile() !== unit.tile()), new Effect_1.default((unit) => {
            transportRegistry.getByUnit(unit).transport().unload(unit);
            if (unit.busy() instanceof Stowed_1.default) {
                unit.setBusy();
            }
        })),
        new Moved_1.default('civ1-unit:unit/moved/trireme-lost-at-sea', new Criterion_1.default((unit) => unit.hasTrait(CoastBound_1.default)), new Criterion_1.default((unit) => unit.moves().value() === 0), new Criterion_1.default((unit) => !unit.tile().isCoast()), new Criterion_1.default(() => randomNumberGenerator() <= 0.5), new Effect_1.default((unit) => {
            ruleRegistry.process(LostAtSea_1.default, unit);
        })),
        new Moved_1.default(
        // A unit that `AttackEndsTurn` (a `Bomber`, which drops its whole payload in one attack) can't attack again until
        //  next turn.
        'civ1-unit:unit/moved/bomber/end-turn-after-attack', new High_1.default(), new Criterion_1.default((unit) => unit.hasTrait(AttackEndsTurn_1.default)), new Criterion_1.default((unit, action) => action instanceof Actions_1.Attack || action instanceof Actions_1.SneakAttack), new Effect_1.default((unit) => {
            unit.moves().set(0);
            unit.setActive(false);
        })),
        new Moved_1.default('civ1-unit:unit/moved/break-peace-treaty', 
        // Any action with an enemy: a sneak attack or capture, or a Diplomat stealing or inciting at peace.
        new Criterion_1.default((unit, action) => typeof action.enemy === 'function'), new Effect_1.default((unit, action) => {
            const peaceTreaties = interactionRegistry
                .getByPlayers(unit.player(), action.enemy())
                .filter((interaction) => interaction instanceof Declarations_1.Peace && interaction.active());
            peaceTreaties.forEach((peaceTreaty) => peaceTreaty.expire(unit.player()));
            // The victim of an attack in peacetime holds a grudge (v474.05's Vendetta flag, OpenCivOne `Segment_29f3.cs`
            //  ~L886-894, `Overlay_22.cs` ~L517). Walking onto or pillaging its land only ends the treaty (`CheckPlayerTurn.cs`
            //  ~L673 and ~L1687 clear Peace and nothing else, #287).
            const enemy = action.enemy();
            if (peaceTreaties.length > 0 &&
                !(action instanceof Actions_1.SneakMove) &&
                !(action instanceof Actions_1.SneakPillage) &&
                !(0, holds_1.hasVendetta)(enemy, unit.player(), interactionRegistry)) {
                interactionRegistry.register(new Declarations_1.Vendetta(enemy, unit.player(), new Never_1.default(), ruleRegistry));
            }
        })),
    ];
};
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=moved.js.map