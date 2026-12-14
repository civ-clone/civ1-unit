import {
  CityGrowthRegistry,
  instance as cityGrowthRegistryInstance,
} from '@civ-clone/core-city-growth/CityGrowthRegistry';
import {
  CityRegistry,
  instance as cityRegistryInstance,
} from '@civ-clone/core-city/CityRegistry';
import {
  ClientRegistry,
  instance as clientRegistryInstance,
} from '@civ-clone/core-client/ClientRegistry';
import {
  Engine,
  instance as engineInstance,
} from '@civ-clone/core-engine/Engine';
import { Caravan, Diplomat, Settlers } from '../../Units';
import { REPEAT_UNIT_RULE, SETTLERS_SHRINK_CITY_RULE } from '../../RuleIds';
import FoundsCities from '@civ-clone/base-unit-trait-founds-cities/FoundsCities';
import {
  RuleRegistry,
  instance as ruleRegistryInstance,
} from '@civ-clone/core-rule/RuleRegistry';
import { Veteran } from '../../UnitImprovements';
import { revokePromotions } from '@civ-clone/core-unit-promotion/promotions';
import {
  UnitImprovementRegistry,
  instance as unitImprovementRegistryInstance,
} from '@civ-clone/core-unit-improvement/UnitImprovementRegistry';
import { BuildableInstance } from '@civ-clone/core-city-build/Buildable';
import BuildingComplete from '@civ-clone/core-city-build/Rules/BulidingComplete';
import Criterion from '@civ-clone/core-rule/Criterion';
import CityBuild from '@civ-clone/core-city-build/CityBuild';
import Effect from '@civ-clone/core-rule/Effect';
import { High } from '@civ-clone/core-rule/Priorities';
import Unit from '@civ-clone/core-unit/Unit';
import homeCity from '../../lib/homeCity';
import isHuman from '@civ-clone/civ1-difficulty/isHuman';

/**
 * The units a player who keeps building military units is still asked about (civ-clone/web-renderer#690).
 *
 * @deprecated No rule reads it: a person's city now repeats any unit, these as well (`REPEAT_UNIT_RULE`,
 *  civ-clone/web-renderer#1813). Kept for one release.
 */
export const notRepeated = [Caravan, Diplomat, Settlers];

// A unit made in a city that `FoundsCities` (Settlers): it costs the city a citizen.
const foundsCities = (buildItem: BuildableInstance): boolean =>
  buildItem instanceof Unit && buildItem.hasTrait(FoundsCities);

export const getRules: (
  cityGrowthRegistry?: CityGrowthRegistry,
  clientRegistry?: ClientRegistry,
  cityRegistry?: CityRegistry,
  unitImprovementRegistry?: UnitImprovementRegistry,
  engine?: Engine,
  ruleRegistry?: RuleRegistry
) => BuildingComplete[] = (
  cityGrowthRegistry: CityGrowthRegistry = cityGrowthRegistryInstance,
  clientRegistry: ClientRegistry = clientRegistryInstance,
  cityRegistry: CityRegistry = cityRegistryInstance,
  unitImprovementRegistry: UnitImprovementRegistry = unitImprovementRegistryInstance,
  engine: Engine = engineInstance,
  ruleRegistry: RuleRegistry = ruleRegistryInstance
): BuildingComplete[] => {
  // Settlers cost their city a citizen, unless it is a size-1 city that is its player's only one, which keeps it. A
  //  size-1 city with others is removed, and the Settlers stay on its square (civ-clone/web-renderer#959). v474.05
  //  `CITYMGT.C`, once the unit is made:
  //
  //  ```c
  //  if (unit != -1 && townbuf[city].production == UTYPE_SETTLERS) {
  //      if (townbuf[city].size > 1 || city_count[selected_owner] > 1) {
  //          if (--townbuf[city].size == 0) {
  //              vanish(city, townbuf[city].x, townbuf[city].y);
  //              unit = create_unit(selected_owner, townbuf[city].production, townbuf[city].x, townbuf[city].y);
  //              kill_civ(selected_owner, 0);
  //  ```
  //
  //  `vanish` (`ECONOMY.C`) takes every unit homed in the city, the Settlers too, and marks the city's slot empty; so
  //  the Settlers are made again, and `create_unit` (`UNITS.C`) homes them in the nearest city left, or in none when
  //  that is another player's (`lib/homeCity`). Here the same unit is given that home, or none, before the city goes
  //  (civ-clone/web-renderer#969), so `civ1-city`'s `city/destroyed/destroy-supported-units` leaves it be and nothing
  //  is made twice. With no home, no city supports it. The unit made again starts afresh (`create_unit`):
  //
  //  ```c
  //  armydata[owner][index].status = 0;
  //  ```
  //
  //  which clears the Veteran the city's Barracks gave the first (`CITYMGT.C`:
  //  `if ((townbuf[city].buildings & HAS_BARRACKS) && unit != -1) armydata[selected_owner][unit].status |=
  //  UNIT_VETERAN;`), and the sentry, fortifying, fortified, assigned and terrain-work orders, none of which a unit
  //  just built has here: only the `Created` rules have run on it, and the only improvement they give is Barracks'
  //  Veteran (`civ1-city-improvement`'s `Rules/Unit/created`). So the same unit loses its Veteran. It was given as the
  //  unit was made, inside `CityBuild#check`, before any `BuildingComplete` rule runs, so this always comes after it.
  //  `kill_civ` (`NEWGAME.C`) does nothing here, as the player has another city. A size-1 city that holds its Settlers
  //  (`Rules/City/hold` on Chieftain, or a ruleset's own `Hold` rule) never gets here. The Settlers are what shrank it
  //  (civ-clone/web-renderer#400).
  const shrinkCity = new BuildingComplete(
    SETTLERS_SHRINK_CITY_RULE,
    new Criterion((cityBuild: CityBuild, buildItem: BuildableInstance) =>
      foundsCities(buildItem)
    ),
    new Criterion(
      (cityBuild: CityBuild): boolean =>
        cityGrowthRegistry.getByCity(cityBuild.city()).size() > 1 ||
        cityRegistry.getByPlayer(cityBuild.city().player()).length > 1
    ),
    new Effect((cityBuild: CityBuild, buildItem: BuildableInstance): void => {
      const city = cityBuild.city(),
        cityGrowth = cityGrowthRegistry.getByCity(city);

      if (cityGrowth.size() === 1) {
        (buildItem as Unit).setCity(
          homeCity(city.player(), city.tile(), cityRegistry, city)
        );

        revokePromotions(buildItem as Unit, Veteran, {
          ruleRegistry,
          unitImprovementRegistry,
        });
      }

      cityGrowth.shrink(buildItem);
    })
  );

  return [
    new BuildingComplete(
      // A person's city that finishes a unit starts another of the same, whatever it is: Settlers, Diplomats and Caravans
      //  as well as military units (civ-clone/web-renderer#690, #1813). v474.05 `CITYMGT.C` leaves the city's
      //  `production` as it was once the unit is made, unless the city is a computer player's:
      //
      //  ```c
      //  if (selected_owner != civnow && unit != -1) {
      //      ...
      //      city_retarget(city);
      //  } else {
      //      townbuf[city].shield_box = 0;
      //  ```
      //
      //  A computer player's city, or one on Auto, is left to choose its own. So is a city that can no longer build the
      //  unit, as its player would be asked. `civ1-enhanced` has a rule that supersedes this one. High, before the
      //  completion is announced, so the announcement can tell the city carried on.
      REPEAT_UNIT_RULE,
      new High(),
      new Criterion(
        (cityBuild: CityBuild, buildItem: BuildableInstance): boolean =>
          buildItem instanceof Unit &&
          !cityBuild.auto() &&
          isHuman(cityBuild.city().player(), clientRegistry)
      ),
      new Effect((cityBuild: CityBuild, buildItem: BuildableInstance): void => {
        const UnitType = buildItem.constructor as typeof Unit;

        if (
          cityBuild.building() !== null ||
          !cityBuild.getAvailable(UnitType)
        ) {
          return;
        }

        cityBuild.build(UnitType);
      })
    ),
    new BuildingComplete(
      // A city its Settlers are about to remove (`settlers-shrink-city`, below) is abandoned: said before the completion
      //  is announced (`civ1-city`'s `city/building-complete/emit`), so a client can tell the player once that the city
      //  was abandoned, rather than that it built Settlers and then that it was destroyed. v474.05 says nothing: it
      //  leaves `city_process` straight after `vanish` (`goto label_exit;`, `CITYMGT.C`), before the message for a
      //  unit built (civ-clone/web-renderer#969). Not while a ruleset has switched that rule off.
      'civ1-unit:city/building-complete/abandoned',
      new High(),
      new Criterion(
        (cityBuild: CityBuild, buildItem: BuildableInstance): boolean =>
          shrinkCity.enabled() &&
          foundsCities(buildItem) &&
          cityGrowthRegistry.getByCity(cityBuild.city()).size() === 1 &&
          cityRegistry.getByPlayer(cityBuild.city().player()).length > 1
      ),
      new Effect((cityBuild: CityBuild, buildItem: BuildableInstance): void => {
        engine.emit('city:abandoned', cityBuild.city(), buildItem);
      })
    ),
    shrinkCity,
  ];
};

export default getRules;
