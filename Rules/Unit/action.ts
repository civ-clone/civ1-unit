import {
  Action,
  hasMovesLeft,
  isNeighbouringTile,
} from '@civ-clone/core-unit/Rules/Action';
import { Land as LandUnit, NavalTransport } from '../../Types';
import { heldBy, holderOf } from '@civ-clone/core-territory/TileOwner';
import {
  AbortMove,
  Activate,
  Attack,
  Automate,
  BribeUnit,
  BuildFortress,
  BuildIrrigation,
  BuildMine,
  BuildRailroad,
  BuildRoad,
  CaptureCity,
  CleanPollution,
  ClearForest,
  ClearJungle,
  ClearSwamp,
  Disband,
  Disembark,
  Embark,
  EstablishEmbassy,
  EstablishTradeRoute,
  Explore,
  Fortify,
  FoundCity,
  GoTo,
  InciteRevolt,
  IndustrialSabotage,
  InvestigateCity,
  JoinCity,
  LandAircraft,
  MeetWithLeader,
  Move,
  NoOrders,
  NuclearAttack,
  Pillage,
  PlantForest,
  RailroadTo,
  RoadTo,
  SetHomeCity,
  Sleep,
  SneakAttack,
  SneakCaptureCity,
  SneakInciteRevolt,
  SneakMove,
  SneakNuclearAttack,
  SneakPillage,
  SneakStealTechnology,
  StealTechnology,
  SubvertCity,
  Unload,
} from '../../Actions';
import {
  CityGrowthRegistry,
  instance as cityGrowthRegistryInstance,
} from '@civ-clone/core-city-growth/CityGrowthRegistry';
import {
  CityNameRegistry,
  instance as cityNameRegistryInstance,
} from '@civ-clone/core-civilization/CityNameRegistry';
import {
  CityBuildRegistry,
  instance as cityBuildRegistryInstance,
} from '@civ-clone/core-city-build/CityBuildRegistry';
import {
  Engine,
  instance as engineInstance,
} from '@civ-clone/core-engine/Engine';
import {
  CityRegistry,
  instance as cityRegistryInstance,
} from '@civ-clone/core-city/CityRegistry';
import {
  CityImprovementRegistry,
  instance as cityImprovementRegistryInstance,
} from '@civ-clone/core-city-improvement/CityImprovementRegistry';
import {
  LandMassRegistry,
  instance as landMassRegistryInstance,
} from '@civ-clone/core-world/LandMassRegistry';
import {
  PlayerResearchRegistry,
  instance as playerResearchRegistryInstance,
} from '@civ-clone/core-science/PlayerResearchRegistry';
import {
  PlayerTreasuryRegistry,
  instance as playerTreasuryRegistryInstance,
} from '@civ-clone/core-treasury/PlayerTreasuryRegistry';
import { bribeCost, inciteCost } from '../../lib/diplomatCosts';
import AdvanceStolen from '@civ-clone/base-unit-action-steal-technology/AdvanceStolen';
import { Palace } from '@civ-clone/library-city/CityImprovements';
import Player from '@civ-clone/core-player/Player';
import {
  Forest,
  Grassland,
  Jungle,
  Plains,
  River,
  Swamp,
} from '@civ-clone/civ1-world/Terrains';
import {
  InteractionRegistry,
  instance as interactionRegistryInstance,
} from '@civ-clone/core-diplomacy/InteractionRegistry';
import {
  Fortress,
  Irrigation,
  Mine,
  Pollution,
  Railroad,
  Road,
} from '@civ-clone/civ1-world/TileImprovements';
import { Land, Water } from '@civ-clone/core-terrain/Types';
import {
  PathFinderRegistry,
  instance as pathFinderRegistryInstance,
} from '@civ-clone/core-world-path/PathFinderRegistry';
import {
  RuleRegistry,
  instance as ruleRegistryInstance,
} from '@civ-clone/core-rule/RuleRegistry';
import {
  StrategyNoteRegistry,
  instance as strategyNoteRegistryInstance,
} from '@civ-clone/core-strategy/StrategyNoteRegistry';
import {
  StrategyRegistry,
  instance as strategyRegistryInstance,
} from '@civ-clone/core-strategy/StrategyRegistry';
import {
  TerrainFeatureRegistry,
  instance as terrainFeatureRegistryInstance,
} from '@civ-clone/core-terrain-feature/TerrainFeatureRegistry';
import {
  TileImprovementRegistry,
  instance as tileImprovementRegistryInstance,
} from '@civ-clone/core-tile-improvement/TileImprovementRegistry';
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
import {
  UnitImprovementRegistry,
  instance as unitImprovementRegistryInstance,
} from '@civ-clone/core-unit-improvement/UnitImprovementRegistry';
import {
  WorkedTileRegistry,
  instance as workedTileRegistryInstance,
} from '@civ-clone/core-city/WorkedTileRegistry';
import City from '@civ-clone/core-city/City';
import Criterion from '@civ-clone/core-rule/Criterion';
import DelayedAction from '@civ-clone/core-unit/DelayedAction';
import { ITransport } from '@civ-clone/core-unit-transport/Transport';
import Or from '@civ-clone/core-rule/Criteria/Or';
import Stowed from '@civ-clone/base-unit-action-embark/Busy/Stowed';
import { Sleep as SleepAboard, isLandUnitAtSea } from '../../lib/sleepAboard';
import RoutePlanner from '@civ-clone/base-unit-action-rules/lib/RoutePlanner';
import {
  PlayerGovernmentRegistry,
  instance as playerGovernmentRegistryInstance,
} from '@civ-clone/core-government/PlayerGovernmentRegistry';
import routeOrders from '../../lib/routeOrders';
import { NO_RAILROAD_IN_CITIES_RULE, SENATE_RULE } from '../../RuleIds';
import Effect from '@civ-clone/core-rule/Effect';
import SenateIntervenes from '@civ-clone/base-government-senate/Rules/SenateIntervenes';
import BuildOnCitySquare from '../BuildOnCitySquare';
import hasSenate from '../../lib/senate';
import senateIntervenes from '@civ-clone/base-government-senate/lib/senate';
import MayEnterLand from '@civ-clone/base-diplomacy/Rules/MayEnterLand';
import NonCombatant from '@civ-clone/base-unit-trait-non-combatant/NonCombatant';
import {
  TreatyLevel,
  hasTreatyLevel,
} from '@civ-clone/base-diplomacy/lib/treatyLevel';
import mayEnterLand from '@civ-clone/base-diplomacy/lib/mayEnterLand';
import treatyPartner from '../../lib/treatyPartner';
import { joinableCity } from '@civ-clone/base-unit-action-join-city/joinableCity';
import { Peace } from '@civ-clone/library-diplomacy/Declarations';
import mayBePillaged from '@civ-clone/base-unit-action-pillage/lib/mayBePillaged';
import Terrain from '@civ-clone/core-terrain/Terrain';
import Tile from '@civ-clone/core-world/Tile';
import TileImprovement from '@civ-clone/core-tile-improvement/TileImprovement';
import Unit from '@civ-clone/core-unit/Unit';
import UnitAction from '@civ-clone/core-unit/Action';
import Wonder from '@civ-clone/core-wonder/Wonder';
import civ1Distance from '@civ-clone/civ1-world/lib/civ1Distance';
import IgnoresZoneOfControl from '@civ-clone/base-unit-trait-ignores-zone-of-control/IgnoresZoneOfControl';
import { isA } from '@civ-clone/core-unit/traits';
import zoneOfControl from '@civ-clone/base-zone-of-control/lib/zoneOfControl';
import {
  attackCriteria as buildAttackCriteria,
  captureCityCriteria as buildCaptureCityCriteria,
} from '@civ-clone/base-unit-action-rules/lib/criteria/attack';
import { tileHasCity } from '@civ-clone/base-unit-action-rules/lib/criteria/domain';
import { pillageCriteria as buildPillageCriteria } from '@civ-clone/base-unit-action-rules/lib/criteria/pillage';
import {
  bribeUnitCriteria as buildBribeUnitCriteria,
  canIncite as buildCanIncite,
  canSteal as buildCanSteal,
  diplomat,
  hasNoEmbassy as buildHasNoEmbassy,
} from '@civ-clone/base-unit-action-rules/lib/criteria/diplomat';
import domainMoveCriteria from '@civ-clone/base-unit-action-rules/lib/criteria/move';
import { canEnterCriterion } from '@civ-clone/core-unit/Rules/CanEnter';
import landing from '@civ-clone/base-unit-action-rules/lib/criteria/landing';
import nuclearCriteria from '@civ-clone/base-unit-action-rules/lib/criteria/nuclear';
import partnerCriteria from '@civ-clone/base-unit-action-rules/lib/criteria/partners';
import peaceCriteria from '@civ-clone/base-unit-action-rules/lib/criteria/peace';
import tradeRoute from '@civ-clone/base-unit-action-rules/lib/criteria/tradeRoute';
import {
  cleanPollution,
  requiresImprovement,
  terrainConversion,
  terrainJob,
} from '@civ-clone/base-unit-action-rules/lib/criteria/worker';
import orders from '@civ-clone/base-unit-action-rules/lib/criteria/orders';
import transport from '@civ-clone/base-unit-action-rules/lib/criteria/transport';
import actionRules, {
  ActionRow,
  actionId,
} from '@civ-clone/base-unit-action-rules/lib/actionRules';
import Description from '@civ-clone/core-rule/Description';
import describedRule from '../../lib/describedRule';
import { terrainJobImprovement } from './movementCost';

/** A terrain conversion, and the terrains it changes (to its `result`). */
export type TerrainConversion = [
  (
    | typeof ClearJungle
    | typeof ClearForest
    | typeof PlantForest
    | typeof ClearSwamp
  ),
  ...(typeof Terrain)[]
];

/** The terrain each conversion changes, in the order its action rules are offered. */
export const terrainConversions: TerrainConversion[] = [
  [ClearJungle, Jungle],
  [ClearForest, Forest],
  // The mine command: Civ1 turns each of these into Forest.
  [PlantForest, Plains, Grassland, Jungle, Swamp],
  [ClearSwamp, Swamp],
];

/**
 * What a conversion's action rule says it does, for the Civilopedia (civ-clone/web-renderer#620): on each of its
 *  terrains, it turns the square into its `result`. Each line names the Settlers' order that does it (Irrigation for
 *  clearing, Mine for planting a forest; see `terrainJobImprovement`).
 */
export const terrainConversionDescription = ([
  ActionType,
  ...terrains
]: TerrainConversion): Description =>
  new Description(
    ...terrains.map((TerrainType: typeof Terrain) => ({
      type: 'converts_to',
      subject: TerrainType,
      terrain: ActionType.result,
      improvement: terrainJobImprovement(ActionType),
    }))
  );

/**
 * What a pillage takes, in the order v474.05 takes it (`CONTROL.C`, the 'P' command, civ-clone/web-renderer#1061):
 *  Irrigation or a Mine, else the Railroad, else the Road. Nothing else on a square, such as Pollution, is pillaged.
 */
export const pillageOrder: (typeof TileImprovement)[] = [
  Irrigation,
  Mine,
  Railroad,
  Road,
];

/** Whether the rule set itself has `improvement` pillaged: an add-on's is for its `Pillageable` rules to say (`mayBePillaged`). */
export const pillageable = (improvement: TileImprovement): boolean =>
  pillageOrder.some(
    (Improvement: typeof TileImprovement): boolean =>
      improvement instanceof Improvement
  );

export const getRules = (
  cityNameRegistry: CityNameRegistry = cityNameRegistryInstance,
  cityRegistry: CityRegistry = cityRegistryInstance,
  ruleRegistry: RuleRegistry = ruleRegistryInstance,
  tileImprovementRegistry: TileImprovementRegistry = tileImprovementRegistryInstance,
  unitImprovementRegistry: UnitImprovementRegistry = unitImprovementRegistryInstance,
  unitRegistry: UnitRegistry = unitRegistryInstance,
  terrainFeatureRegistry: TerrainFeatureRegistry = terrainFeatureRegistryInstance,
  transportRegistry: TransportRegistry = transportRegistryInstance,
  turn: Turn = turnInstance,
  interactionRegistry: InteractionRegistry = interactionRegistryInstance,
  workedTileRegistry: WorkedTileRegistry = workedTileRegistryInstance,
  pathFinderRegistry: PathFinderRegistry = pathFinderRegistryInstance,
  strategyNoteRegistry: StrategyNoteRegistry = strategyNoteRegistryInstance,
  cityGrowthRegistry: CityGrowthRegistry = cityGrowthRegistryInstance,
  landMassRegistry: LandMassRegistry = landMassRegistryInstance,
  cityBuildRegistry: CityBuildRegistry = cityBuildRegistryInstance,
  cityImprovementRegistry: CityImprovementRegistry = cityImprovementRegistryInstance,
  playerResearchRegistry: PlayerResearchRegistry = playerResearchRegistryInstance,
  playerTreasuryRegistry: PlayerTreasuryRegistry = playerTreasuryRegistryInstance,
  strategyRegistry: StrategyRegistry = strategyRegistryInstance,
  engine: Engine = engineInstance,
  playerGovernmentRegistry: PlayerGovernmentRegistry = playerGovernmentRegistryInstance
): (Action | SenateIntervenes | BuildOnCitySquare)[] => {
  // Where an aircraft moving onto `to` would land, for `land-aircraft`.
  const { landsInCity, landingTransport, canLandAircraft } = landing({
    cityRegistry,
    unitRegistry,
  });

  // The routes the `goto`, `road-to` and `railroad-to` criteria find, kept for the actions their effects build
  //  (civ-clone/web-renderer#307). Every action's criteria are validated before any effect runs, so `goto` comes before
  //  `road-to` and `railroad-to`, which reuse its route.
  const routePlanner = new RoutePlanner({
    engine,
    pathFinderRegistry,
    ruleRegistry,
    strategyNoteRegistry,
  });

  // An attack or a capture only once any peace has expired; the sneak forms of each (and every covert action) break an
  //  active one.
  const {
      atPeace,
      allPeaceExpired,
      allAtPeace,
      ownerPeaceExpired,
      peaceWithOwner,
    } = peaceCriteria({ cityRegistry, interactionRegistry, unitRegistry }),
    // Diplomats and Caravans (`NonCombatant`) never attack: v474.05 stops them before any combat. A Nuclear unit
    //  (`Detonates`) never fights: it detonates (`nuclear-attack`, below). A unit with no attack (Settlers, a Transport)
    //  can't attack: v474.05 lets it, and it always loses (#642).
    attackCriteria = buildAttackCriteria({ cityRegistry, unitRegistry }),
    // Diplomats and Caravans never take a city: their own actions are what they can do to a foreign city.
    captureCityCriteria = buildCaptureCityCriteria({
      cityRegistry,
      ruleRegistry,
      unitRegistry,
    });

  // The players a Nuclear unit would attack on `to`: those with a unit there, and the owner of a city there. In
  //  v474.05 it detonates when it attacks any unit, or moves into a rival's city, and never over empty land.
  const {
    nuclearTargets,
    nuclearAttackCriteria,
    noNuclearTargetAtPeace,
    anyNuclearTargetAtPeace,
  } = nuclearCriteria({ cityRegistry, unitRegistry }, atPeace);

  // Where a Caravan can set up a trade route (v474.05 `PlayerTurn.cs` L1802-L1890): any foreign city, but not from a
  //  ship; or one of its owner's own cities other than its home, 10 or more away, or on another continent while that
  //  city isn't building a Wonder (civ-clone/web-renderer#57).
  const { tradeRouteCriteria } = tradeRoute(
    { cityRegistry },
    {
      qualifies: (home: City, city: City): boolean => {
        if (civ1Distance(home.tile(), city.tile()) >= 10) {
          return true;
        }

        const building = cityBuildRegistry.getByCity(city).building();

        return (
          landMassRegistry.getByTile(home.tile()) !==
            landMassRegistry.getByTile(city.tile()) &&
          !(
            building !== null &&
            Object.prototype.isPrototypeOf.call(Wonder, building.item())
          )
        );
      },
    }
  );

  // A Diplomat's actions on a rival's city (v474.05 `PlayerTurn.cs` L1802-L1905, civ-clone/web-renderer#58): next to
  //  it, with moves left, and not from a ship. Units in the city don't matter: the Diplomat never enters it.
  const { diplomatCriteria } = diplomat({ cityRegistry }),
    // Once per city, whether or not there's anything to take: v474.05 offers it against any city not already robbed,
    //  and the Diplomat that finds nothing says so (`diplomat`'s `NOTHING_FOUND_RULE`, civ-clone/web-renderer#972).
    canSteal = buildCanSteal(
      { cityRegistry },
      (unit: Unit, city: City): boolean =>
        !interactionRegistry
          .entries()
          .some(
            (interaction) =>
              interaction instanceof AdvanceStolen &&
              (interaction as unknown as AdvanceStolen).city() === city
          )
    ),
    // One embassy with each civilization.
    hasNoEmbassy = buildHasNoEmbassy({ cityRegistry, interactionRegistry }),
    // A capital can't be incited.
    canIncite = buildCanIncite({ cityRegistry }, (city: City): boolean =>
      cityImprovementRegistry
        .getByCity(city)
        .some(
          (improvement) =>
            improvement instanceof Palace && !improvement.destroyed()
        )
    ),
    // A lone foreign unit, not in a city (v474.05 `F22_0000_0639`).
    bribeUnitCriteria = buildBribeUnitCriteria({ cityRegistry, unitRegistry }),
    costToIncite = (to: Tile): number =>
      inciteCost(
        cityRegistry.getByTile(to)!,
        cityGrowthRegistry,
        cityImprovementRegistry,
        playerTreasuryRegistry,
        ruleRegistry
      );

  // A treaty partner's land (#287, `treatyPartner`): v474.05 asks about a move onto it from land, unless the unit's
  //  own units are there already (`CheckPlayerTurn.cs` ~L1662-1705), and about pillaging it.
  const partnerOf = (unit: Unit, tile: Tile): Player | null =>
      treatyPartner(
        unit,
        tile,
        interactionRegistry,
        tileImprovementRegistry,
        workedTileRegistry
      ),
    // Whether `tile` is a partner's land that a rule lets `unit` onto (`MayEnterLand`).
    isLetIn = (unit: Unit, tile: Tile): boolean => {
      const partner = partnerOf(unit, tile);

      return (
        partner !== null && mayEnterLand({ ruleRegistry }, unit, tile, partner)
      );
    },
    // `onPartnersLand` is the first of their actions' criteria: it's the cheap one that rules most tiles out (most
    //  tiles aren't worked).
    { movePartner, onPartnersLand, offPartnersLand } = partnerCriteria(
      {
        // Our own units on the tile already let another follow them without asking, but not one that was let in: a
        //  Settlers a rule lets onto a partner's land doesn't bring an army in after it.
        unitRegistry: {
          getByTile: (tile: Tile): Unit[] =>
            unitRegistry.getByTile(tile).filter((unit) => !isLetIn(unit, tile)),
        } as UnitRegistry,
      },
      // One that a rule lets in breaks no treaty by walking there.
      (unit: Unit, tile: Tile): Player | null =>
        isLetIn(unit, tile) ? null : partnerOf(unit, tile)
    ),
    // Whose land pillaging `tile` damages. A city stops working a tile as another player's unit gets there, so one that
    //  was let in (`MayEnterLand`), its peace unbroken, would pillage it as nobody's: it's still the land of whoever
    //  let it in, where one of their cities could work it and no one else's could.
    pillagedPartnerOf = (unit: Unit, tile: Tile): Player | null => {
      const partner = partnerOf(unit, tile);

      if (
        partner !== null ||
        holderOf(tile) !== null ||
        unit.hasTrait(NonCombatant) ||
        workedTileRegistry.getByTile(tile) !== null ||
        ruleRegistry.get(MayEnterLand).length === 0
      ) {
        return partner;
      }

      const owners = new Set(
          cityRegistry
            // With borders (core-territory), a city's land is what it holds.
            .filter(
              (city: City): boolean =>
                !city.destroyed() &&
                heldBy(city) === null &&
                city.tiles().includes(tile)
            )
            .map((city: City): Player => city.player())
        ),
        [owner] = owners;

      return owners.size === 1 &&
        owner !== unit.player() &&
        hasTreatyLevel(
          { interactionRegistry },
          unit.player(),
          owner,
          TreatyLevel.Peace
        ) &&
        mayEnterLand({ ruleRegistry }, unit, tile, owner)
        ? owner
        : null;
    },
    { pillagingPartnersLand, notPillagingPartnersLand } = partnerCriteria(
      { unitRegistry },
      pillagedPartnerOf
    );

  // The owner of the city on `to`, for the overruled forms of the actions on a city.
  const cityOwner = (unit: Unit, to: Tile): Player =>
    cityRegistry.getByTile(to)!.player();

  // Every land unit but Diplomats and Caravans can pillage in Civ1, so Settlers (`Terraforms`) can as well as the
  //  military units (`Fortifies`). Kept in this shape, which the equivalence test checks: in Civ1 it is every land unit
  //  but the `NonCombatant`s.
  const pillageCriteria = buildPillageCriteria(
      { tileImprovementRegistry },
      // An add-on's improvements too (`Pillageable`).
      mayBePillaged(ruleRegistry, pillageable)
    ),
    // Never on a city's square, as v474.05 (civd `CONTROL.C` ~331, `if ((map_flags(ku, jv) & 1) || ...)
    //  human_msg("*PILLAGE");`), where every city has a Road (civ-clone/web-renderer#1113).
    notInCity = new Criterion(
      (unit: Unit, to: Tile): boolean => cityRegistry.getByTile(to) === null
    ),
    // This is analogous to the original Civilization unit adjacency rules.
    // You may only move your `Unit` to the `Tile` if...
    moveCriteria = domainMoveCriteria(
      { cityRegistry, ruleRegistry, unitRegistry },
      zoneOfControl(unitRegistry, {
        exemptMovers: [
          // ...it's not a `LandUnit` (`Air`, and `Naval` `Unit`s can ignore adjacency `Rule`s)...
          (unit: Unit, to: Tile, from: Tile): boolean => !isA(unit, LandUnit),
          // ...it ignores zones of control (a Diplomat or a Caravan)...
          (unit: Unit, to: Tile): boolean =>
            unit.hasTrait(IgnoresZoneOfControl),
        ],
        // ...there's not an enemy `Unit` adjacent to the current `Tile` and also the target `Tile`...
        exerts: (tileUnit: Unit, unit: Unit): boolean =>
          isA(tileUnit, LandUnit) &&
          // Ignore `LandUnit`s in `Transport` on `Water`
          tileUnit.tile().terrain() instanceof Land &&
          tileUnit.player() !== unit.player(),
        exemptMoves: [
          // ...unless you're moving to a `Tile` that already has one of your `Unit`s on...
          (unit: Unit, to: Tile, from: Tile): boolean =>
            unitRegistry
              .getByTile(to)
              .filter(
                (tileUnit: Unit): boolean => tileUnit.player() === unit.player()
              ).length > 0,
          // ...or to, or from, one of your `City`s.
          (unit: Unit, to: Tile, from: Tile): boolean =>
            [from, to]
              .map((tile) => cityRegistry.getByTile(tile))
              .some(
                (city) =>
                  city instanceof City && city.player() === unit.player()
              ),
        ],
      })
    );

  // Terrain work, boarding and leaving transports, and the orders a unit is given on its own tile.
  const {
      fortifyCriteria,
      sleepCriteria,
      activateCriteria,
      disbandCriteria,
      noOrdersCriteria,
      foundCityCriteria,
      joinCityCriteria,
      setHomeCityCriteria,
      exploreCriteria,
      automateCriteria,
    } = orders({ cityRegistry, ruleRegistry, unitImprovementRegistry }),
    { embarkCriteria, disembarkCriteria, unloadCriteria } = transport({
      ruleRegistry,
      transportRegistry,
      unitRegistry,
    }),
    // Not a land unit at sea, aboard a transport (civ-clone/web-renderer#1031).
    notAtSea = new Criterion(
      (unit: Unit, to: Tile, from: Tile = unit.tile()): boolean =>
        !isLandUnitAtSea(unit, from)
    );

  // Landing from a ship, whoever's land it is.
  // Not onto another player's units: v474.05 refuses a land unit on Ocean any step onto them ("*AMPHIB", before
  //  any combat), so it can neither attack them nor land beside them (civ-clone/web-renderer#1606). Nor into
  //  another player's city: an empty one is taken (`capture-city`), not walked into.
  const landingCriteria = [
      ...disembarkCriteria,
      new Criterion((unit: Unit, to: Tile): boolean =>
        unitRegistry
          .getByTile(to)
          .every(
            (tileUnit: Unit): boolean => tileUnit.player() === unit.player()
          )
      ),
      new Criterion((unit: Unit, to: Tile): boolean => {
        const city = cityRegistry.getByTile(to);

        return city === null || city.player() === unit.player();
      }),
    ],
    // Off onto territory a treaty partner holds (core-territory), in a game with borders. Elsewhere a landing is free,
    //  as it was, on a partner's worked and improved land too.
    trespassesOnHeld = (unit: Unit, to: Tile, from: Tile): boolean =>
      holderOf(to) !== null && movePartner(unit, to, from) !== null,
    offHeldLand = new Criterion(
      (unit: Unit, to: Tile, from: Tile = unit.tile()): boolean =>
        !trespassesOnHeld(unit, to, from)
    ),
    // Only from sea: in port a unit aboard can walk ashore, which `sneak-move` and `abort-move` ask about already.
    ontoHeldLand = new Criterion(
      (unit: Unit, to: Tile, from: Tile = unit.tile()): boolean =>
        !from.isLand() && trespassesOnHeld(unit, to, from)
    ),
    sneakAshore = (
      unit: Unit,
      to: Tile,
      from: Tile = unit.tile()
    ): UnitAction =>
      new SneakMove(
        from,
        to,
        unit,
        movePartner(unit, to, from)!,
        ruleRegistry,
        transportRegistry.getByUnit(unit).transport()
      ) as UnitAction;

  // The table, in the order the actions are offered: the AI takes the first action it's offered, and the UI lists them
  //  in this order. A Republic or Democracy can't break a treaty (#133): a row that would (`breaksTreaty`) is offered
  //  only without a Senate, and with one its `overruled/` form is offered instead, straight after it, which v474.05
  //  answers with "Overruled by the Senate. Action canceled." A blocked move has spent its cost already; a blocked
  //  attack keeps its moves (#133).
  const actions: Action[] = actionRules(
    'civ1-unit',
    [
      // First of the Diplomat's: v474.05's computer players only ever steal, and the AI takes the first action offered.
      {
        name: 'steal-technology',
        criteria: [
          ...diplomatCriteria,
          canSteal,
          new Criterion(
            (unit: Unit, to: Tile): boolean =>
              !peaceWithOwner.validate(unit, to)
          ),
        ],
        effect: (unit: Unit, to: Tile, from: Tile = unit.tile()): UnitAction =>
          new StealTechnology(
            from,
            to,
            unit,
            cityRegistry.getByTile(to)!,
            ruleRegistry
          ) as UnitAction,
      },

      {
        name: 'sneak-steal-technology',
        criteria: [...diplomatCriteria, canSteal, peaceWithOwner],
        effect: (
          unit: Unit,
          to: Tile,
          from: Tile = unit.tile()
        ): UnitAction => {
          const city = cityRegistry.getByTile(to)!;

          return new SneakStealTechnology(
            from,
            to,
            unit,
            city,
            city.player(),
            ruleRegistry
          ) as unknown as UnitAction;
        },
        breaksTreaty: {
          blocked: (unit: Unit, to: Tile, from: Tile): UnitAction =>
            new SneakStealTechnology(
              from,
              to,
              unit,
              cityRegistry.getByTile(to)!,
              cityOwner(unit, to),
              ruleRegistry
            ) as unknown as UnitAction,
        },
      },

      // v474.05 has no peace check on an embassy or an investigation, and neither breaks a treaty.
      {
        name: 'establish-embassy',
        criteria: [...diplomatCriteria, hasNoEmbassy],
        effect: (unit: Unit, to: Tile, from: Tile = unit.tile()): UnitAction =>
          new EstablishEmbassy(
            from,
            to,
            unit,
            cityRegistry.getByTile(to)!,
            ruleRegistry
          ) as UnitAction,
      },

      {
        name: 'investigate-city',
        criteria: [...diplomatCriteria],
        effect: (unit: Unit, to: Tile, from: Tile = unit.tile()): UnitAction =>
          new InvestigateCity(
            from,
            to,
            unit,
            cityRegistry.getByTile(to)!,
            ruleRegistry
          ) as UnitAction,
      },

      {
        name: 'industrial-sabotage',
        criteria: [...diplomatCriteria],
        effect: (unit: Unit, to: Tile, from: Tile = unit.tile()): UnitAction =>
          new IndustrialSabotage(
            from,
            to,
            unit,
            cityRegistry.getByTile(to)!,
            ruleRegistry
          ) as UnitAction,
      },

      // Offered whether or not the Diplomat's owner can afford it, so the price can be shown; the action refuses if
      //  not.
      {
        name: 'incite-revolt',
        criteria: [
          ...diplomatCriteria,
          canIncite,
          new Criterion(
            (unit: Unit, to: Tile): boolean =>
              !peaceWithOwner.validate(unit, to)
          ),
        ],
        effect: (unit: Unit, to: Tile, from: Tile = unit.tile()): UnitAction =>
          new InciteRevolt(
            from,
            to,
            unit,
            cityRegistry.getByTile(to)!,
            costToIncite(to),
            ruleRegistry
          ) as unknown as UnitAction,
      },

      // At peace, inciting ends the peace; subverting costs double and keeps it. v474.05 has no Senate check on either;
      //  inciting gets one here (#133).
      {
        name: 'sneak-incite-revolt',
        criteria: [...diplomatCriteria, canIncite, peaceWithOwner],
        effect: (
          unit: Unit,
          to: Tile,
          from: Tile = unit.tile()
        ): UnitAction => {
          const city = cityRegistry.getByTile(to)!;

          return new SneakInciteRevolt(
            from,
            to,
            unit,
            city,
            costToIncite(to),
            city.player(),
            ruleRegistry
          ) as unknown as UnitAction;
        },
        breaksTreaty: {
          blocked: (unit: Unit, to: Tile, from: Tile): UnitAction =>
            new SneakInciteRevolt(
              from,
              to,
              unit,
              cityRegistry.getByTile(to)!,
              costToIncite(to),
              cityOwner(unit, to),
              ruleRegistry
            ) as unknown as UnitAction,
        },
      },

      {
        name: 'subvert-city',
        criteria: [...diplomatCriteria, canIncite, peaceWithOwner],
        effect: (unit: Unit, to: Tile, from: Tile = unit.tile()): UnitAction =>
          new SubvertCity(
            from,
            to,
            unit,
            cityRegistry.getByTile(to)!,
            costToIncite(to) * 2,
            ruleRegistry
          ) as unknown as UnitAction,
      },

      // The Diplomat stays, with no moves left (v474.05 `F22_0000_0000`).
      {
        name: 'meet-with-leader',
        criteria: [...diplomatCriteria],
        effect: (unit: Unit, to: Tile, from: Tile = unit.tile()): UnitAction =>
          new MeetWithLeader(
            from,
            to,
            unit,
            cityRegistry.getByTile(to)!.player(),
            ruleRegistry
          ) as UnitAction,
      },

      // A lone foreign unit, not in a city, ships and aircraft included (v474.05 `F22_0000_0639`). There's no peace
      //  check, and the Diplomat keeps its moves.
      {
        name: 'bribe-unit',
        criteria: [...bribeUnitCriteria],
        effect: (
          unit: Unit,
          to: Tile,
          from: Tile = unit.tile()
        ): UnitAction => {
          const [target] = unitRegistry.getByTile(to);

          return new BribeUnit(
            from,
            to,
            unit,
            target,
            bribeCost(
              target,
              cityImprovementRegistry,
              playerTreasuryRegistry,
              ruleRegistry
            ),
            ruleRegistry
          ) as unknown as UnitAction;
        },
      },

      // Before `move`, so the arrow keys and the AI take it first, as Civ1's AI does: it always sets up the route.
      //  `move` is still offered into one of the player's own cities, so the player can choose to keep moving.
      {
        name: 'establish-trade-route',
        criteria: [...tradeRouteCriteria],
        effect: (unit: Unit, to: Tile, from: Tile = unit.tile()): UnitAction =>
          new EstablishTradeRoute(
            from,
            to,
            unit,
            cityRegistry.getByTile(to)!,
            ruleRegistry
          ) as UnitAction,
      },

      // Before `move`, so it's the first action for a tile an aircraft can land on: the arrow keys and the AI take the
      // first action. `move` is still offered there, so a GoTo (and the action menu) can fly over instead.
      {
        name: 'land-aircraft',
        criteria: [
          isNeighbouringTile,
          hasMovesLeft,
          new Criterion((unit: Unit, to: Tile): boolean =>
            canLandAircraft(unit, to)
          ),
          new Criterion((unit: Unit, to: Tile): boolean =>
            unitRegistry
              .getByTile(to)
              .every(
                (tileUnit: Unit): boolean => tileUnit.player() === unit.player()
              )
          ),
          // An add-on's `CanEnter` rules can keep it off the square, as they do a move.
          canEnterCriterion(ruleRegistry),
        ],
        effect: (unit: Unit, to: Tile, from: Tile = unit.tile()): UnitAction =>
          new LandAircraft(
            from,
            to,
            unit,
            // A city with a Carrier in it: land in the city.
            landsInCity(unit, to) ? null : landingTransport(unit, to),
            ruleRegistry
          ) as UnitAction,
      },

      {
        name: 'move',
        criteria: [...moveCriteria, offPartnersLand],
        effect: (unit: Unit, to: Tile, from: Tile = unit.tile()): UnitAction =>
          new Move(from, to, unit, ruleRegistry) as UnitAction,
      },

      // Onto a treaty partner's land (#287): Break treaty or, with a Senate, `Overruled`, then Cancel, which spends the
      //  move's cost (v474.05 takes it before asking).
      {
        name: 'sneak-move',
        criteria: [onPartnersLand, ...moveCriteria],
        effect: (unit: Unit, to: Tile, from: Tile = unit.tile()): UnitAction =>
          new SneakMove(
            from,
            to,
            unit,
            movePartner(unit, to, from)!,
            ruleRegistry
          ) as UnitAction,
        breaksTreaty: {
          blocked: (unit: Unit, to: Tile, from: Tile): UnitAction =>
            new SneakMove(
              from,
              to,
              unit,
              movePartner(unit, to, from)!,
              ruleRegistry
            ) as UnitAction,
          cost: (unit: Unit, to: Tile, from: Tile): number =>
            new Move(from, to, unit, ruleRegistry).movementCost(),
        },
      },

      {
        name: 'abort-move',
        criteria: [onPartnersLand, ...moveCriteria],
        effect: (unit: Unit, to: Tile, from: Tile = unit.tile()): UnitAction =>
          new AbortMove(
            from,
            to,
            unit,
            movePartner(unit, to, from)!,
            ruleRegistry
          ) as UnitAction,
      },

      {
        name: 'attack',
        // A land unit aboard a ship doesn't attack (v474.05 `CONTROL.C`, "*AMPHIB": civ-clone/web-renderer#1606).
        criteria: [...attackCriteria, notAtSea, allPeaceExpired],
        effect: (unit: Unit, to: Tile, from: Tile = unit.tile()): UnitAction =>
          new Attack(from, to, unit, ruleRegistry, unitRegistry),
      },

      {
        name: 'sneak-attack',
        criteria: [...attackCriteria, notAtSea, allAtPeace],
        effect: (
          unit: Unit,
          to: Tile,
          from: Tile = unit.tile()
        ): UnitAction => {
          const enemies = Array.from(
            new Set(
              unitRegistry
                .getByTile(to)
                .filter((tileUnit) =>
                  interactionRegistry
                    .getByPlayers(unit.player(), tileUnit.player())
                    .some(
                      (interaction): interaction is Peace =>
                        interaction instanceof Peace && interaction.active()
                    )
                )
                .map((unit) => unit.player())
            )
          );

          if (enemies.length > 1) {
            console.warn('Multiple targets for declaring war:');
            console.warn(enemies);
            console.warn('core-unit/Rules/Unit/action.ts');
          }

          return new SneakAttack(
            from,
            to,
            unit,
            enemies[0],
            ruleRegistry,
            unitRegistry
          ) as UnitAction;
        },
        breaksTreaty: {
          blocked: (unit: Unit, to: Tile, from: Tile): UnitAction =>
            new SneakAttack(
              from,
              to,
              unit,
              unitRegistry.getByTile(to)[0].player(),
              ruleRegistry,
              unitRegistry
            ) as UnitAction,
        },
      },

      {
        name: 'nuclear-attack',
        criteria: [...nuclearAttackCriteria, noNuclearTargetAtPeace],
        effect: (unit: Unit, to: Tile, from: Tile = unit.tile()): UnitAction =>
          new NuclearAttack(from, to, unit, ruleRegistry) as UnitAction,
      },

      {
        name: 'sneak-nuclear-attack',
        criteria: [...nuclearAttackCriteria, anyNuclearTargetAtPeace],
        effect: (
          unit: Unit,
          to: Tile,
          from: Tile = unit.tile()
        ): UnitAction => {
          const [enemy] = nuclearTargets(unit, to).filter(
            (player: Player): boolean => atPeace(unit.player(), player)
          );

          return new SneakNuclearAttack(
            from,
            to,
            unit,
            enemy,
            ruleRegistry
          ) as UnitAction;
        },
        breaksTreaty: {
          blocked: (unit: Unit, to: Tile, from: Tile): UnitAction =>
            new SneakNuclearAttack(
              from,
              to,
              unit,
              nuclearTargets(unit, to).filter((player: Player): boolean =>
                atPeace(unit.player(), player)
              )[0],
              ruleRegistry
            ) as UnitAction,
        },
      },

      // From a ship, an empty city is taken whatever the treaty, with nothing asked and the treaty kept: v474.05 asks
      //  about a treaty only for a move from land (`CONTROL.C` ~868, `gi != 10 && iw != 10`), and `capunit` checks none
      //  (civ-clone/web-renderer#1619).
      {
        name: 'capture-city',
        criteria: [
          ...captureCityCriteria,
          new Criterion(
            (unit: Unit, to: Tile, from: Tile = unit.tile()): boolean =>
              ownerPeaceExpired.validate(unit, to, from) ||
              isLandUnitAtSea(unit, from)
          ),
        ],
        effect: (
          unit: Unit,
          to: Tile,
          from: Tile = unit.tile()
        ): UnitAction => {
          const city = cityRegistry.getByTile(to)!;

          return new CaptureCity(
            from,
            to,
            unit,
            city,
            ruleRegistry
          ) as UnitAction;
        },
      },

      {
        name: 'sneak-capture-city',
        criteria: [...captureCityCriteria, peaceWithOwner, notAtSea],
        effect: (
          unit: Unit,
          to: Tile,
          from: Tile = unit.tile()
        ): UnitAction => {
          const city = cityRegistry.getByTile(to)!;

          return new SneakCaptureCity(
            from,
            to,
            unit,
            city,
            city.player(),
            ruleRegistry
          ) as UnitAction;
        },
        breaksTreaty: {
          blocked: (unit: Unit, to: Tile, from: Tile): UnitAction =>
            new SneakCaptureCity(
              from,
              to,
              unit,
              cityRegistry.getByTile(to)!,
              cityOwner(unit, to),
              ruleRegistry
            ) as UnitAction,
        },
      },

      {
        name: 'pillage',
        criteria: [...pillageCriteria, notInCity, notPillagingPartnersLand],
        effect: (unit: Unit, to: Tile, from: Tile = unit.tile()): UnitAction =>
          new Pillage(
            from,
            to,
            unit,
            ruleRegistry,
            tileImprovementRegistry,
            turn
          ),
      },

      // Pillaging a treaty partner's land breaks the treaty (v474.05 `CheckPlayerTurn.cs` ~L642-686).
      {
        name: 'sneak-pillage',
        criteria: [...pillageCriteria, notInCity, pillagingPartnersLand],
        effect: (unit: Unit, to: Tile, from: Tile = unit.tile()): UnitAction =>
          new SneakPillage(
            from,
            to,
            unit,
            pillagedPartnerOf(unit, to)!,
            ruleRegistry,
            tileImprovementRegistry,
            turn
          ) as UnitAction,
        breaksTreaty: {
          blocked: (unit: Unit, to: Tile, from: Tile): UnitAction =>
            new SneakPillage(
              from,
              to,
              unit,
              pillagedPartnerOf(unit, to)!,
              ruleRegistry,
              tileImprovementRegistry,
              turn
            ) as UnitAction,
        },
      },

      {
        name: 'fortify',
        criteria: [...fortifyCriteria],
        effect: (unit: Unit, to: Tile, from: Tile = unit.tile()): UnitAction =>
          new Fortify(
            from,
            to,
            unit,
            ruleRegistry,
            turn,
            unitImprovementRegistry
          ),
      },

      // Not a land unit `Stowed` aboard a transport: it's asleep aboard already, as v474.05 leaves a unit that boards
      //  one (`U.status |= 1`, CONTROL.C), and it goes wherever the transport goes. It can still be disbanded. One
      //  that has been woken at sea sleeps `Stowed` again (`lib/sleepAboard`), as v474.05 never wakes it there, rather
      //  than `Sleeping`, which wakes when a foreign unit comes into sight (civ-clone/web-renderer#1031). A land unit in
      //  port and an aircraft aboard a Carrier sleep as any unit does: v474.05 wakes those as `Sleeping` does.
      {
        name: 'sleep',
        criteria: [
          ...sleepCriteria,
          new Criterion(
            (unit: Unit): boolean =>
              !(isA(unit, LandUnit) && unit.busy() instanceof Stowed)
          ),
        ],
        effect: (unit: Unit, to: Tile, from: Tile = unit.tile()): UnitAction =>
          isLandUnitAtSea(unit, from)
            ? new SleepAboard(from, to, unit, ruleRegistry, turn, unitRegistry)
            : new Sleep(from, to, unit, ruleRegistry, turn, unitRegistry),
      },

      // Waking a unit that's asleep, fortified or busy with a job (civ-clone/web-renderer#160): its `Activate` rules
      //  (`activate.ts`) decide what that does. Not cargo: a unit `Stowed` aboard a transport is woken by unloading, and
      //  an aircraft collected by a Carrier stays active while stowed, so it would be offered this beside its own orders.
      {
        name: 'activate',
        criteria: [...activateCriteria],
        effect: (unit: Unit, to: Tile, from: Tile = unit.tile()): UnitAction =>
          new Activate(from, to, unit, ruleRegistry),
      },

      {
        name: 'disband',
        criteria: [...disbandCriteria],
        effect: (unit: Unit, to: Tile, from: Tile = unit.tile()): UnitAction =>
          new Disband(from, to, unit, ruleRegistry),
      },

      {
        name: 'no-orders',
        criteria: [...noOrdersCriteria],
        effect: (unit: Unit, to: Tile, from: Tile = unit.tile()): UnitAction =>
          new NoOrders(from, to, unit, ruleRegistry),
      },

      {
        name: 'found-city',
        criteria: [...foundCityCriteria],
        effect: (unit: Unit, to: Tile, from: Tile = unit.tile()): UnitAction =>
          new FoundCity(
            from,
            to,
            unit,
            cityNameRegistry,
            ruleRegistry,
            workedTileRegistry
          ),
      },

      // On one of its player's cities, where `found-city` is not offered, so the two can share a key. The size limit is
      // a `CanJoinCity` rule (`canJoinCity.ts`).
      {
        name: 'join-city',
        criteria: [...joinCityCriteria],
        effect: (unit: Unit, to: Tile, from: Tile = unit.tile()): UnitAction =>
          new JoinCity(
            from,
            to,
            unit,
            joinableCity(unit, from, cityRegistry, ruleRegistry)!,
            ruleRegistry,
            cityGrowthRegistry
          ),
      },

      // The improvements a unit builds, each with the action that builds it and what else it needs.
      ...(
        [
          [
            Irrigation,
            BuildIrrigation,
            // Water nearby: Civ1's River is a terrain, so it counts on the unit's own square as well as beside it.
            new Or(
              new Criterion(
                (unit: Unit, to: Tile, from: Tile = unit.tile()): boolean =>
                  from.terrain() instanceof River
              ),
              new Criterion(
                (unit: Unit, to: Tile, from: Tile = unit.tile()): boolean =>
                  from
                    .getAdjacent()
                    .some(
                      (tile: Tile): boolean =>
                        tile.terrain() instanceof River ||
                        tile.terrain() instanceof Water ||
                        (tileImprovementRegistry
                          .getByTile(tile)
                          .some(
                            (improvement: TileImprovement): boolean =>
                              improvement instanceof Irrigation
                          ) &&
                          !tileHasCity(tile, cityRegistry))
                    )
              )
            ),
          ],
          [Mine, BuildMine],
          [Road, BuildRoad],
          [
            Railroad,
            BuildRailroad,
            requiresImprovement({ tileImprovementRegistry }, Road),
          ],
          // Never on a city's square, whatever a `BuildOnCitySquare` rule says: v474.05 refuses the order there
          //  (`CONTROL.C`, 'f', `map_flags & 0x21`; civ-clone/web-renderer#388).
          [
            Fortress,
            BuildFortress,
            new Criterion(
              (unit: Unit, to: Tile): boolean => !tileHasCity(to, cityRegistry)
            ),
          ],
        ] as [typeof TileImprovement, typeof DelayedAction, ...Criterion[]][]
      ).map(
        ([Improvement, ActionType, ...extra]: [
          typeof TileImprovement,
          typeof DelayedAction,
          ...Criterion[]
        ]): ActionRow => ({
          improvement: Improvement,
          // On a city's square, only if no `BuildOnCitySquare` rule refuses it: Civ1's refuses a Railroad there
          //  (`NO_RAILROAD_IN_CITIES_RULE`, civ-clone/web-renderer#1029).
          extra: [
            ...extra,
            new Criterion(
              (unit: Unit, to: Tile): boolean =>
                !tileHasCity(to, cityRegistry) ||
                ruleRegistry
                  .process(BuildOnCitySquare, to, Improvement, unit.player())
                  .every((allowed: boolean): boolean => allowed)
            ),
          ],
          effect: (
            unit: Unit,
            to: Tile,
            from: Tile = unit.tile()
          ): UnitAction => new ActionType(from, to, unit, ruleRegistry, turn),
        })
      ),

      // The terrain each conversion changes.
      ...terrainConversions.map(
        ([ActionType, ...terrains]: TerrainConversion): ActionRow => ({
          conversion: ActionType,
          terrains,
          effect: (
            unit: Unit,
            to: Tile,
            from: Tile = unit.tile()
          ): UnitAction =>
            new ActionType(
              from,
              to,
              unit,
              ruleRegistry,
              terrainFeatureRegistry,
              turn
            ),
        })
      ),

      // Only on a polluted tile, as v474.05's menu offers it (`GameMenus.cs` L308, civ-clone/web-renderer#32).
      {
        name: 'clean-pollution',
        criteria: cleanPollution({ tileImprovementRegistry }, Pollution),
        effect: (unit: Unit, to: Tile, from: Tile = unit.tile()): UnitAction =>
          new CleanPollution(
            from,
            to,
            unit,
            ruleRegistry,
            tileImprovementRegistry,
            turn
          ),
      },

      {
        name: 'embark',
        criteria: [...embarkCriteria],
        effect: (
          unit: Unit,
          to: Tile,
          from: Tile = unit.tile()
        ): UnitAction => {
          const [transport] = unitRegistry
            .getByTile(to)
            .filter(
              (tileUnit: Unit): boolean => tileUnit instanceof NavalTransport
            )
            .filter(
              (tileUnit: Unit): boolean =>
                (tileUnit as NavalTransport).hasCapacity() &&
                (tileUnit as NavalTransport).canStow(unit)
            );

          return new Embark(
            from,
            to,
            unit,
            transport as unknown as ITransport,
            ruleRegistry
          ) as UnitAction;
        },
      },

      // `transportRegistry.hasUnit` first, as in `movementCost.ts`: it's asked of every tile beside every unit the AI
      //  considers moving. An aircraft takes off with a plain `Move` instead (`moved/take-off` unloads it), because
      //  `Disembark` ends the unit's turn, and an aircraft that has just taken off needs its moves. `moved/take-off`
      //  also unloads a unit that walks off a ship in a city with a `Move`.
      {
        name: 'disembark',
        criteria: [...landingCriteria, offHeldLand],
        effect: (
          unit: Unit,
          to: Tile,
          from: Tile = unit.tile()
        ): UnitAction => {
          const transport = transportRegistry.getByUnit(unit).transport();

          return new Disembark(
            from,
            to,
            unit,
            transport,
            ruleRegistry
          ) as UnitAction;
        },
      },

      // Off a ship onto a treaty partner's territory, in a game with borders: asked about as `sneak-move` is. Elsewhere a
      //  landing never is.
      {
        name: 'sneak-disembark',
        criteria: [...landingCriteria, ontoHeldLand],
        effect: sneakAshore,
        breaksTreaty: {
          blocked: sneakAshore,
          cost: (unit: Unit, to: Tile, from: Tile): number =>
            new Move(from, to, unit, ruleRegistry).movementCost(),
        },
      },

      {
        name: 'abort-disembark',
        criteria: [...landingCriteria, ontoHeldLand],
        effect: (unit: Unit, to: Tile, from: Tile = unit.tile()): UnitAction =>
          new AbortMove(
            from,
            to,
            unit,
            movePartner(unit, to, from)!,
            ruleRegistry
          ) as UnitAction,
      },

      {
        name: 'unload',
        criteria: [...unloadCriteria],
        effect: (unit: Unit, to: Tile, from: Tile = unit.tile()): UnitAction =>
          new Unload(from, to, unit, ruleRegistry),
      },

      // Before `road-to` and `railroad-to`, which reuse the route it finds. The `GoTo` follows the route that was found
      //  to offer it, rather than searching for it again when it's performed (civ-clone/web-renderer#307).
      {
        name: 'goto',
        criteria: [
          hasMovesLeft,
          new Criterion(
            (unit: Unit, to: Tile, from: Tile) =>
              to !== from && !to.isNeighbourOf(from)
          ),
          routePlanner.goTo(),
        ],
        effect: routePlanner.goToEffect(GoTo),
      },

      // Road to and Railroad to (civ-clone/web-renderer#195): a worker goes to a distant square, building on each
      //  square of the way where it's offered the build. Which of them a unit may be given is `routeOrders`'s.
      ...(
        [
          [RoadTo, 'road-to'],
          [RailroadTo, 'railroad-to'],
        ] as [typeof RoadTo | typeof RailroadTo, string][]
      ).map(
        ([RouteAction, name]): ActionRow => ({
          name,
          criteria: [
            hasMovesLeft,
            new Criterion(
              (unit: Unit, to: Tile, from: Tile) =>
                to !== from && !to.isNeighbourOf(from)
            ),
            new Criterion((unit: Unit): boolean =>
              routeOrders(unit, playerResearchRegistry).includes(RouteAction)
            ),
            routePlanner.route(),
          ],
          effect: routePlanner.routeEffect(RouteAction),
        })
      ),

      {
        name: 'set-home-city',
        criteria: [...setHomeCityCriteria],
        effect: (unit: Unit, to: Tile, from: Tile): UnitAction =>
          new SetHomeCity(from, to, unit, ruleRegistry, cityRegistry),
      },

      // Standing orders, run by the game's strategies (`base-strategy-explore`, `base-strategy-terrain-work`). Offered
      //  whether or not the game has the strategy: without it, the order hands the unit straight back.
      {
        name: 'explore',
        // Land units that fight (and Diplomats and Caravans, which have `Fortifies` too) and ships. Not Settlers, which
        //  have work to do, nor aircraft, which have fuel to mind.
        // Nor a land unit at sea, aboard a transport: it has nothing to explore from there (civ-clone/web-renderer#1031).
        criteria: [...exploreCriteria, notAtSea],
        effect: (unit: Unit, to: Tile, from: Tile = unit.tile()): UnitAction =>
          new Explore(
            from,
            to,
            unit,
            ruleRegistry,
            strategyRegistry,
            strategyNoteRegistry,
            { pathFinderRegistry, unitRegistry }
          ),
      },

      {
        name: 'automate',
        // Nor at sea, aboard a transport, as `explore`: it has no work to do from there.
        criteria: [...automateCriteria, notAtSea],
        effect: (unit: Unit, to: Tile, from: Tile = unit.tile()): UnitAction =>
          new Automate(
            from,
            to,
            unit,
            ruleRegistry,
            strategyRegistry,
            strategyNoteRegistry,
            { pathFinderRegistry, unitRegistry }
          ),
      },
    ],
    {
      ruleRegistry,
      // The treaty partner is the owner of the city or units on the target square, or else the player whose worked
      //  land it is (`treatyPartner`). Civ1's Senate rule doesn't read it.
      hasSenate: (
        player: Player,
        other: Player | null,
        unit: Unit,
        to: Tile
      ): boolean =>
        senateIntervenes(
          player,
          other ??
            treatyPartner(
              unit,
              to,
              interactionRegistry,
              tileImprovementRegistry,
              workedTileRegistry
            ),
          { reason: 'break-treaty' },
          ruleRegistry
        ),
      cityRegistry,
      unitRegistry,
    }
  );

  return [
    // The conversions' rules, made by `actionRules`, which takes no description: each as its own rule that says what it
    //  does, in the same place (civ-clone/web-renderer#620).
    ...actions.map((rule: Action): Action => {
      const conversion = terrainConversions.find(
        ([ActionType]: TerrainConversion): boolean =>
          rule.id() === actionId('civ1-unit', `terrain/${ActionType.name}`)
      );

      return conversion === undefined
        ? rule
        : describedRule(rule, terrainConversionDescription(conversion));
    }),
    // Civ1 builds no Railroad on a city's square (v474.05 `CONTROL.C`, the 'r' command, `fz & 1`,
    //  civ-clone/web-renderer#1029). Its own rule, so a rule set can supersede it to allow one.
    new BuildOnCitySquare(
      NO_RAILROAD_IN_CITIES_RULE,
      new Criterion(
        (tile: Tile, Improvement: typeof TileImprovement): boolean =>
          Improvement === Railroad
      ),
      new Effect((): boolean => false)
    ),
    // The Republic's and Democracy's Senate won't let the player break a treaty (v474.05 `F0_29f3_0c9e`, #133). The
    //  rows above ask it through `SenateIntervenes`, so another rule set's Senate can answer differently.
    new SenateIntervenes(
      SENATE_RULE,
      new Effect((player: Player): boolean =>
        hasSenate(player, playerGovernmentRegistry)
      )
    ),
  ];
};

export default getRules;
