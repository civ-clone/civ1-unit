import {
  CityBuildRegistry,
  instance as cityBuildRegistryInstance,
} from '@civ-clone/core-city-build/CityBuildRegistry';
import {
  ClientRegistry,
  instance as clientRegistryInstance,
} from '@civ-clone/core-client/ClientRegistry';
import {
  CITY_SQUARE_WORK_RULE,
  FIRST_BUILD_DEFENDER_RULE,
} from '../../RuleIds';
import { Musketman, Rifleman, Warrior } from '../../Units';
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
import Effect from '@civ-clone/core-rule/Effect';
import { Low } from '@civ-clone/core-rule/Priorities';
import Unit from '@civ-clone/core-unit/Unit';
import isHuman from '@civ-clone/civ1-difficulty/isHuman';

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
export const defenders: (typeof Unit)[] = [Rifleman, Musketman, Warrior];

export { CITY_SQUARE_WORK_RULE, FIRST_BUILD_DEFENDER_RULE };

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
  clientRegistry?: ClientRegistry,
  unitRegistry?: UnitRegistry,
  ruleRegistry?: RuleRegistry,
  tileImprovementRegistry?: TileImprovementRegistry
) => Created[] = (
  cityBuildRegistry: CityBuildRegistry = cityBuildRegistryInstance,
  clientRegistry: ClientRegistry = clientRegistryInstance,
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
    // A person's new city starts on the defender it can build (`defenders`, above), even with a unit already in it, as
    //  v474.05's first build is (civ-clone/web-renderer#691, #1813). A computer player's city has its own choice
    //  instead: v474.05 replaces the defender with `find_slot` (`CITY.C`, `townbuf[city].production =
    //  find_slot(player, city);`), which its own client makes here. Low, so after the ruleset has given the city its
    //  build.
    FIRST_BUILD_DEFENDER_RULE,
    new Low(),
    new Criterion((city: City): boolean =>
      isHuman(city.player(), clientRegistry)
    ),
    new Effect((city: City): void => {
      // Looked for here, not in a criterion: every `Created` rule's criteria are checked before any effect runs, so
      //  the build the ruleset registers in its own `Created` rule (civ1-city's `register-city-build`) isn't there
      //  yet when they are. A ruleset without one (a test's, say) gives the city nothing to choose.
      const [cityBuild] = cityBuildRegistry.filter(
        (cityBuild) => cityBuild.city() === city
      );

      if (!cityBuild || cityBuild.building() !== null) {
        return;
      }

      const available = cityBuild
          .available()
          .map((buildItem) => buildItem.item()),
        defender = defenders.find((UnitType) => available.includes(UnitType));

      if (!defender) {
        return;
      }

      cityBuild.build(defender);
    })
  ),
];

export default getRules;
