import AttackEndsTurn from '@civ-clone/base-unit-trait-attack-ends-turn/AttackEndsTurn';
import CoastBound from '@civ-clone/base-unit-trait-coast-bound/CoastBound';
import Player from '@civ-clone/core-player/Player';
import {
  CityRegistry,
  instance as cityRegistryInstance,
} from '@civ-clone/core-city/CityRegistry';
import {
  Attack,
  Disembark,
  Move,
  SneakAttack,
  SneakMove,
  SneakPillage,
} from '../../Actions';
import {
  Engine,
  instance as engineInstance,
} from '@civ-clone/core-engine/Engine';
import {
  InteractionRegistry,
  instance as interactionRegistryInstance,
} from '@civ-clone/core-diplomacy/InteractionRegistry';
import {
  RuleRegistry,
  instance as ruleRegistryInstance,
} from '@civ-clone/core-rule/RuleRegistry';
import {
  TransportRegistry,
  instance as transportRegistryInstance,
} from '@civ-clone/core-unit-transport/TransportRegistry';
import {
  Turn,
  instance as turnInstance,
} from '@civ-clone/core-turn-based-game/Turn';
import {
  UnitRegistry,
  instance as unitRegistryInstance,
} from '@civ-clone/core-unit/UnitRegistry';
import Action from '@civ-clone/core-unit/Action';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import High from '@civ-clone/core-rule/Priorities/High';
import { ITransport } from '@civ-clone/core-unit-transport/Transport';
import LostAtSea from '@civ-clone/core-unit-transport/Rules/LostAtSea';
import Moved from '@civ-clone/core-unit/Rules/Moved';
import Sleeping from '@civ-clone/base-unit-action-sleep/Rules/Sleeping';
import Tile from '@civ-clone/core-world/Tile';
import { Air, Land, NavalTransport } from '../../Types';
import { isA } from '@civ-clone/core-unit/traits';
import Stowed from '@civ-clone/base-unit-action-embark/Busy/Stowed';
import { isLandUnitAtSea, restow } from '../../lib/sleepAboard';
import Unit from '@civ-clone/core-unit/Unit';
import { Peace, Vendetta } from '@civ-clone/library-diplomacy/Declarations';
import Never from '@civ-clone/core-diplomacy/Expiries/Never';
import { hasVendetta } from '@civ-clone/library-diplomacy/lib/holds';
import { instance as rngInstance } from '@civ-clone/core-random';

export const getRules = (
  transportRegistry: TransportRegistry = transportRegistryInstance,
  ruleRegistry: RuleRegistry = ruleRegistryInstance,
  randomNumberGenerator: () => number = rngInstance,
  engine: Engine = engineInstance,
  cityRegistry: CityRegistry = cityRegistryInstance,
  // No longer used: aircraft fuel is checked at the end of the turn (`Rules/Player/turnEnd`). Kept so the positional
  // arguments after it still line up for existing callers.
  turn: Turn = turnInstance,
  interactionRegistry: InteractionRegistry = interactionRegistryInstance,
  unitRegistry: UnitRegistry = unitRegistryInstance
): Moved[] => {
  // Stows each of `units` aboard `transport`, as `Embark` and `LandAircraft` do, until it is full.
  const collect = (transport: NavalTransport, units: Unit[]): void =>
      units.forEach((unit: Unit): void => {
        if (!transport.hasCapacity() || !transport.canStow(unit)) {
          return;
        }

        transport.stow(unit, unit.tile());

        unit.setBusy(new Stowed());
      }),
    // The transport's own units on the tile it has just moved onto, that aren't already aboard something.
    unitsToCollect = (transport: Unit, tile: Tile = transport.tile()): Unit[] =>
      unitRegistry
        .getByTile(tile)
        .filter(
          (unit: Unit): boolean =>
            unit !== transport &&
            unit.player() === transport.player() &&
            !transportRegistry.hasUnit(unit)
        ),
    // A transport's own move that took it onto a new tile (not one it was carried along on, and not an attack).
    transportMoved = [
      new Criterion((unit: Unit): boolean => unit instanceof NavalTransport),
      new Criterion(
        (unit: Unit, action: Action): boolean => action instanceof Move
      ),
      new Criterion(
        (unit: Unit, action: Action): boolean => action.to() === unit.tile()
      ),
    ],
    isOwnCity = (unit: Unit): boolean =>
      cityRegistry.getByTile(unit.tile())?.player() === unit.player();

  return [
    new Moved(
      'civ1-unit:unit/moved/emit',
      new Effect((unit: Unit, action: Action): void => {
        engine.emit('unit:moved', unit, action);
      })
    ),
    new Moved(
      'civ1-unit:unit/moved/apply-visibility',
      new Effect((unit: Unit): void => unit.applyVisibility())
    ),
    new Moved(
      'civ1-unit:unit/moved/end-moves-when-exhausted',
      new Criterion((unit: Unit): boolean => unit.moves().value() < 0.3),
      new Effect((unit: Unit): void => {
        unit.moves().set(0);
        unit.setActive(false);
      })
    ),
    new Moved(
      // A transport leaving one of its player's cities takes only the units sentried aboard (`Stowed`, or `Sleeping`
      // as `moved/collect-sleeping` reads it), as in Civ1: the rest have orders of their own there, or none yet, and
      // stay behind (civ-clone/web-renderer#553). At sea, all of its cargo goes with it. So does an aircraft aboard a
      // Carrier, awake or not: one aboard has no orders but to take off, which leaves it (`moved/take-off`).
      'civ1-unit:unit/moved/move-cargo',
      new Criterion((unit: Unit): boolean => unit instanceof NavalTransport),
      new Criterion(
        (unit: Unit, action: Action): boolean => action instanceof Move
      ),
      new Criterion((unit: Unit): boolean =>
        (unit as NavalTransport).hasCargo()
      ),
      new Effect((unit: Unit, action: Action): void => {
        const transport = unit as NavalTransport,
          leftPort =
            cityRegistry.getByTile(action.from())?.player() === unit.player();

        transport.cargo().forEach((cargo: Unit): void => {
          if (
            leftPort &&
            !(cargo instanceof Air) &&
            !(cargo.busy() instanceof Stowed) &&
            !(cargo.busy() instanceof Sleeping)
          ) {
            transport.unload(cargo);

            return;
          }

          cargo.action(action.forUnit(cargo));

          // A ship that sails on at sea puts every land unit it carries back to sleep, as in v474.05 (CONTROL.C,
          //  `status |= 1`), so one woken aboard doesn't ask for orders until it's picked out again. Not into port:
          //  there v474.05 wakes a sleeping unit an enemy comes beside, which `Stowed` never does, so cargo is left as
          //  it was (civ-clone/web-renderer#1031).
          if (
            isLandUnitAtSea(cargo) &&
            transportRegistry.hasUnit(cargo) &&
            !(cargo.busy() instanceof Stowed)
          ) {
            restow(cargo);
          }
        });
      })
    ),
    // These two come after `move-cargo`, so a unit collected here isn't also sent along the move just made.
    new Moved(
      // A Carrier that moves onto its player's aircraft picks them up. Aircraft in a city have landed, so they're only
      // collected there if they are sleeping (`moved/collect-sleeping`).
      'civ1-unit:unit/moved/collect-aircraft',
      ...transportMoved,
      new Criterion((unit: Unit): boolean => !isOwnCity(unit)),
      new Effect((unit: Unit): void =>
        collect(
          unit as NavalTransport,
          unitsToCollect(unit).filter(
            (tileUnit: Unit): boolean => tileUnit instanceof Air
          )
        )
      )
    ),
    new Moved(
      // A transport that moves into one of its player's cities picks up the units sleeping there, as in Civ1.
      'civ1-unit:unit/moved/collect-sleeping',
      ...transportMoved,
      new Criterion((unit: Unit): boolean => isOwnCity(unit)),
      new Effect((unit: Unit): void =>
        collect(
          unit as NavalTransport,
          unitsToCollect(unit).filter(
            (tileUnit: Unit): boolean => tileUnit.busy() instanceof Sleeping
          )
        )
      )
    ),
    new Moved(
      'civ1-unit:unit/moved/disembark',
      new Criterion(
        (unit: Unit, action: Action): boolean => action instanceof Disembark
      ),
      new Effect((unit: Unit): void => {
        const manifest = transportRegistry.getByUnit(unit);

        manifest.transport().unload(unit);

        transportRegistry.unregister(manifest);

        // Woken, as a unit that leaves a transport with a plain `Move` is (`moved/take-off`): asleep ashore, nothing
        //  would ever wake it (civ-clone/web-renderer#1109).
        if (unit.busy() instanceof Stowed) {
          unit.setBusy();
        }
      })
    ),
    new Moved(
      // A unit can leave its transport with a plain `Move`, keeping its moves (`Disembark` would end its turn): an
      // aircraft taking off from a Carrier, or a unit walking off a ship in a city. Once it has left the transport's tile
      // it is no longer aboard. A Move that takes it along with the transport (`moved/move-cargo`) leaves it on the
      // transport's tile, so doesn't unload it.
      'civ1-unit:unit/moved/take-off',
      new Criterion(
        (unit: Unit, action: Action): boolean => action instanceof Move
      ),
      // A `Disembark` is a `Move` too, and `moved/disembark` unloads it. Every rule's criteria are checked before any
      // effect runs, so without this the unit would still look aboard here.
      new Criterion(
        (unit: Unit, action: Action): boolean => !(action instanceof Disembark)
      ),
      new Criterion((unit: Unit): boolean => transportRegistry.hasUnit(unit)),
      new Criterion(
        (unit: Unit): boolean =>
          transportRegistry.getByUnit(unit).transport().tile() !== unit.tile()
      ),
      new Effect((unit: Unit): void => {
        transportRegistry.getByUnit(unit).transport().unload(unit);

        if (unit.busy() instanceof Stowed) {
          unit.setBusy();
        }
      })
    ),
    new Moved(
      'civ1-unit:unit/moved/trireme-lost-at-sea',
      new Criterion((unit: Unit): boolean => unit.hasTrait(CoastBound)),
      new Criterion((unit: Unit): boolean => unit.moves().value() === 0),
      new Criterion((unit: Unit): boolean => !unit.tile().isCoast()),
      new Criterion((): boolean => randomNumberGenerator() <= 0.5),
      new Effect((unit: Unit): void => {
        ruleRegistry.process(LostAtSea, unit as unknown as ITransport);
      })
    ),

    new Moved(
      // A unit that `AttackEndsTurn` (a `Bomber`, which drops its whole payload in one attack) can't attack again until
      //  next turn.
      'civ1-unit:unit/moved/bomber/end-turn-after-attack',
      new High(),
      new Criterion((unit: Unit): boolean => unit.hasTrait(AttackEndsTurn)),
      new Criterion(
        (unit: Unit, action: Action): boolean =>
          action instanceof Attack || action instanceof SneakAttack
      ),
      new Effect((unit: Unit): void => {
        unit.moves().set(0);
        unit.setActive(false);
      })
    ),

    new Moved(
      'civ1-unit:unit/moved/break-peace-treaty',
      // Any action with an enemy: a sneak attack or capture, or a Diplomat stealing or inciting at peace.
      new Criterion(
        (unit: Unit, action: Action) =>
          typeof (action as unknown as { enemy?: unknown }).enemy === 'function'
      ),
      new Effect((unit: Unit, action: Action) => {
        const peaceTreaties = interactionRegistry
          .getByPlayers(
            unit.player(),
            (action as unknown as { enemy(): Player }).enemy()
          )
          .filter(
            (interaction): interaction is Peace =>
              interaction instanceof Peace && interaction.active()
          );

        peaceTreaties.forEach((peaceTreaty) =>
          peaceTreaty.expire(unit.player())
        );

        // The victim of an attack in peacetime holds a grudge (v474.05's Vendetta flag, OpenCivOne `Segment_29f3.cs`
        //  ~L886-894, `Overlay_22.cs` ~L517). Walking onto or pillaging its land only ends the treaty (`CheckPlayerTurn.cs`
        //  ~L673 and ~L1687 clear Peace and nothing else, #287).
        const enemy = (action as unknown as { enemy(): Player }).enemy();

        if (
          peaceTreaties.length > 0 &&
          !(action instanceof SneakMove) &&
          !(action instanceof SneakPillage) &&
          !hasVendetta(enemy, unit.player(), interactionRegistry)
        ) {
          interactionRegistry.register(
            new Vendetta(enemy, unit.player(), new Never(), ruleRegistry)
          );
        }
      })
    ),
  ];
};

export default getRules;
