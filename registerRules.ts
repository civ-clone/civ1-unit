import action, { pillageOrder, pillageable } from './Rules/Unit/action';
import activate from './Rules/Unit/activate';
import battleStrength from './Rules/Unit/battleStrength';
import {
  buildRequirements,
  describedRequirements,
  obsoletedBy,
} from './Requirements';
import { OBSOLESCENCE } from './RuleSets';
import { Requirement } from '@civ-clone/core-requirement/Requirement';
import RuleSet from '@civ-clone/core-rule/RuleSet';
import { deriveBuildRules, navalNeedsCoastRule } from './Rules/City/build';
import buildCost from './Rules/City/buildCost';
import buildingComplete from './Rules/City/buildingComplete';
import canJoinCity from './Rules/Unit/canJoinCity';
import canStow from './Rules/Unit/canStow';
import cityCaptured from './Rules/City/captured';
import cityCreated from './Rules/City/created';
import created from './Rules/Unit/created';
import defeated from './Rules/Unit/defeated';
import destroyed from './Rules/Unit/destroyed';
import detonated from './Rules/Unit/detonated';
import diplomat from './Rules/Unit/diplomat';
import expectedMovementCost from './Rules/Unit/expectedMovementCost';
import shortStepChance from './Rules/Unit/shortStepChance';
import halted from './Rules/Unit/halted';
import hold from './Rules/City/hold';
import impassable from './Rules/Unit/impassable';
import lostAtSea from './Rules/Unit/lostAtSea';
import moved from './Rules/Unit/moved';
import mayBePillaged from '@civ-clone/base-unit-action-pillage/lib/mayBePillaged';
import pillageTarget from '@civ-clone/base-unit-action-pillage/lib/pillageTarget';
import freeRailroadMove from './Rules/Unit/freeRailroadMove';
import movementCost from './Rules/Unit/movementCost';
import playerAction from './Rules/Player/action';
import stowed from './Rules/Unit/stowed';
import strength from './Rules/Unit/strength';
import tradeRouteEstablished from './Rules/Unit/tradeRouteEstablished';
import traits from './Rules/Unit/traits';
import transferred from './Rules/Unit/transferred';
import turnEnd from './Rules/Player/turnEnd';
import unitYield from './Rules/Unit/yield';
import unsupported from './Rules/Unit/unsupported';
import validateMove from './Rules/Unit/validateMove';
import { Game, defaultGame } from '@civ-clone/core-game';

export const register = (game: Game): void => {
  // What each unit type can do (fortify, found cities, ignore zones of control...), first, so that no rule registered
  //  below can be asked about a unit before its traits are declared.
  game.rules.register(...traits());

  game.rules.register(
    ...action(
      game.cityNames,
      game.cities,
      game.rules,
      game.tileImprovements,
      game.unitImprovements,
      game.units,
      game.terrainFeatures,
      game.transports,
      game.turn,
      game.interactions,
      game.workedTiles,
      game.pathFinders,
      game.strategyNotes,
      game.cityGrowth,
      game.landMasses,
      game.cityBuilds,
      game.cityImprovements,
      game.playerResearch,
      game.playerTreasuries,
      game.strategies,
      game.engine,
      game.playerGovernments
    ),
    ...activate(game.unitImprovements),
    navalNeedsCoastRule()
  );

  // Which units a city may build, from the entries in `Requirements`: their rules land where the build rules always
  //  were, between the rules above and below, so nothing else moves in the order rules run (civ-clone/web-renderer#37).
  game.requirements.add(
    deriveBuildRules(game.playerResearch),
    ...buildRequirements
  );
  game.requirements.add(null, ...describedRequirements);

  // Units going obsolete, as a set a new game can switch off (civ-clone/web-renderer#158): with it off, a city can go
  //  on building Phalanxes after Gunpowder. A set of its own for each game, as a game may add to its sets.
  game.ruleSets.register(
    new RuleSet(
      OBSOLESCENCE,
      ...obsoletedBy.map((entry: Requirement): string => entry.id)
    )
  );

  game.rules.register(
    ...buildCost(),
    ...buildingComplete(
      game.cityGrowth,
      game.clients,
      game.cities,
      game.unitImprovements,
      game.engine,
      game.rules
    ),
    ...hold(game.cityGrowth, game.difficulty, game.rules),
    ...cityCreated(
      game.cityBuilds,
      game.clients,
      game.units,
      game.rules,
      game.tileImprovements
    ),
    ...canJoinCity(game.cityGrowth),
    ...canStow(),
    ...cityCaptured(
      game.cities,
      game.units,
      game.cityGrowth,
      game.playerWorlds
    ),
    ...created(game.units, game.engine),
    ...defeated(
      game.cities,
      game.rules,
      game.tileImprovements,
      game.units,
      game.engine
    ),
    ...destroyed(
      game.units,
      game.unitImprovements,
      game.engine,
      game.transports,
      game.unitLosses
    ),
    ...detonated(
      game.cities,
      game.cityImprovements,
      game.cityGrowth,
      game.rules,
      game.units,
      game.engine,
      game.rng,
      game.tileImprovements
    ),
    ...expectedMovementCost(),
    ...shortStepChance(),
    ...impassable(
      game.interactions,
      game.tileImprovements,
      game.workedTiles,
      game.rules
    ),
    ...halted(game.engine),
    ...lostAtSea(game.engine, game.unitLosses, game.transports),
    ...moved(
      game.transports,
      game.rules,
      game.rng,
      game.engine,
      game.cities,
      game.turn,
      game.interactions,
      game.units
    ),
    ...movementCost(game.tileImprovements, game.transports, game.rules),
    ...freeRailroadMove(game.clients, game.strategyNotes),
    ...playerAction(game.units),
    // What a pillage takes, in v474.05's order, and never what can't be pillaged (civ-clone/web-renderer#1061).
    pillageTarget(
      'civ1-unit',
      mayBePillaged(game.rules, pillageable),
      pillageOrder
    ),
    ...stowed(game.rules, game.turn, game.units),
    ...diplomat(
      game.cityBuilds,
      game.cityImprovements,
      game.cities,
      game.interactions,
      game.playerResearch,
      game.playerTreasuries,
      game.rules,
      game.turn,
      game.engine,
      game.rng
    ),
    ...transferred(
      game.unitImprovements,
      game.engine,
      game.strategyNotes,
      game.rules
    ),
    ...tradeRouteEstablished(
      game.tradeRoutes,
      game.playerTreasuries,
      game.playerResearch,
      game.landMasses,
      game.engine
    ),
    ...turnEnd(
      game.units,
      game.cities,
      game.transports,
      game.strategyNotes,
      game.rules
    ),
    ...battleStrength(game.difficulty, game.clients),
    ...strength(
      game.cities,
      game.cityImprovements,
      game.unitImprovements,
      game.tileImprovements
    ),
    ...unitYield(game.unitImprovements, game.rules, game.transports),
    ...unsupported(game.engine),
    ...validateMove(game.rng)
  );
};

// The plugin loader imports each package for this side effect. Until it passes
// a `Game` of its own, dropping it would produce a game with silently absent
// rules — no error, just wrong behaviour.
register(defaultGame);

export default register;
