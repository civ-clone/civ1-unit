import {
  BuildPreferencesRegistry,
  instance as buildPreferencesRegistryInstance,
} from '@civ-clone/core-city-build/BuildPreferencesRegistry';
import {
  CityBuildRegistry,
  instance as cityBuildRegistryInstance,
} from '@civ-clone/core-city-build/CityBuildRegistry';
import {
  MechanizedInfantry,
  Musketman,
  Rifleman,
  Spearman,
  Warrior,
} from '../../Units';
import {
  Fortress,
  Irrigation,
  Mine,
  Railroad,
  Road,
} from '@civ-clone/civ1-world/TileImprovements';
import {
  RuleRegistry,
  instance as ruleRegistryInstance,
} from '@civ-clone/core-rule/RuleRegistry';
import {
  UnitRegistry,
  instance as unitRegistryInstance,
} from '@civ-clone/core-unit/UnitRegistry';
import BuildOnCitySquare from '../BuildOnCitySquare';
import BuildingFortress from '@civ-clone/base-unit-action-build-fortress/Rules/BuildingFortress';
import BuildingIrrigation from '@civ-clone/base-unit-action-build-irrigation/Rules/BuildingIrrigation';
import BuildingMine from '@civ-clone/base-unit-action-build-mine/Rules/BuildingMine';
import BuildingRailroad from '@civ-clone/base-unit-action-build-railroad/Rules/BuildingRailroad';
import BuildingRoad from '@civ-clone/base-unit-action-build-road/Rules/BuildingRoad';
import Busy from '@civ-clone/core-unit/Rules/Busy';
import City from '@civ-clone/core-city/City';
import {
  TileImprovementRegistry,
  instance as tileImprovementRegistryInstance,
} from '@civ-clone/core-tile-improvement/TileImprovementRegistry';
import TileImprovement from '@civ-clone/core-tile-improvement/TileImprovement';
import Created from '@civ-clone/core-city/Rules/Created';
import Criterion from '@civ-clone/core-rule/Criterion';
import { CITY_SQUARE_WORK_RULE } from '../../RuleIds';
import Effect from '@civ-clone/core-rule/Effect';
import { Low } from '@civ-clone/core-rule/Priorities';
import Unit from '@civ-clone/core-unit/Unit';

// What a new city builds first for a player who asks it to build a defender, best first (civ-clone/web-renderer#691).
export const defenders: (typeof Unit)[] = [
  MechanizedInfantry,
  Rifleman,
  Musketman,
  Spearman,
  Warrior,
];

export { CITY_SQUARE_WORK_RULE };

// The improvement each terrain job builds, by the `Busy` rule its Settlers are given.
const jobs: [typeof Busy, typeof TileImprovement][] = [
  [BuildingFortress, Fortress],
  [BuildingIrrigation, Irrigation],
  [BuildingMine, Mine],
  [BuildingRailroad, Railroad],
  [BuildingRoad, Road],
];

export const getRules: (
  cityBuildRegistry?: CityBuildRegistry,
  buildPreferencesRegistry?: BuildPreferencesRegistry,
  unitRegistry?: UnitRegistry,
  ruleRegistry?: RuleRegistry,
  tileImprovementRegistry?: TileImprovementRegistry
) => Created[] = (
  cityBuildRegistry: CityBuildRegistry = cityBuildRegistryInstance,
  buildPreferencesRegistry: BuildPreferencesRegistry = buildPreferencesRegistryInstance,
  unitRegistry: UnitRegistry = unitRegistryInstance,
  ruleRegistry: RuleRegistry = ruleRegistryInstance,
  tileImprovementRegistry: TileImprovementRegistry = tileImprovementRegistryInstance
): Created[] => [
  // Settlers at work on the square a city is founded on stop what may no longer be built there, as they would have
  //  been refused it on a city's square (civ-clone/web-renderer#1135): a Fortress never, and anything a
  //  `BuildOnCitySquare` rule refuses (Civ1's Railroad, unless a rule set supersedes that). They stop too what the
  //  square now has: civ1-city gives a new city a Road, and Irrigation where it can be irrigated, as v474.05 does
  //  (`CITY.C` ~101). v474.05 checks each order every turn, so its work stops too. Anything else is finished. Low, after
  //  the city's own improvements are laid.
  new Created(
    CITY_SQUARE_WORK_RULE,
    new Low(),
    new Effect((city: City): void =>
      unitRegistry.getByTile(city.tile()).forEach((unit: Unit): void => {
        const busy = unit.busy(),
          [, Improvement] =
            jobs.find(
              ([BusyType]: [typeof Busy, typeof TileImprovement]): boolean =>
                busy instanceof BusyType
            ) ?? [];

        if (
          Improvement === undefined ||
          (Improvement !== Fortress &&
            !tileImprovementRegistry
              .getByTile(city.tile())
              .some(
                (tileImprovement: TileImprovement): boolean =>
                  tileImprovement instanceof Improvement
              ) &&
            ruleRegistry
              .process(
                BuildOnCitySquare,
                city.tile(),
                Improvement,
                unit.player()
              )
              .every((allowed: boolean): boolean => allowed))
        ) {
          return;
        }

        unit.setBusy();
        unit.setActive();
      })
    )
  ),
  new Created(
    // A new city starts on the best defender it can build, even with a unit already in it, as Civ1's first build would
    //  be, rather than asking (civ-clone/web-renderer#691). Low, so after the ruleset has given the city its build.
    'civ1-unit:city/created/first-build-defender',
    new Low(),
    new Criterion(
      (city: City): boolean =>
        buildPreferencesRegistry.get(city.player()).firstBuild
    ),
    new Effect((city: City): void => {
      const cityBuild = cityBuildRegistry.getByCity(city),
        available = cityBuild.available().map((buildItem) => buildItem.item()),
        defender = defenders.find((UnitType) => available.includes(UnitType));

      if (cityBuild.building() !== null || !defender) {
        return;
      }

      cityBuild.build(defender);
    })
  ),
];

export default getRules;
