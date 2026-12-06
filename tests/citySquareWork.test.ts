import {
  Fortress,
  Irrigation,
  Railroad,
  Road,
} from '@civ-clone/civ1-world/TileImprovements';
import BuildOnCitySquare from '../Rules/BuildOnCitySquare';
import BuildPreferencesRegistry from '@civ-clone/core-city-build/BuildPreferencesRegistry';
import BuildingFortress from '@civ-clone/base-unit-action-build-fortress/Rules/BuildingFortress';
import BuildingIrrigation from '@civ-clone/base-unit-action-build-irrigation/Rules/BuildingIrrigation';
import BuildingRoad from '@civ-clone/base-unit-action-build-road/Rules/BuildingRoad';
import BuildingRailroad from '@civ-clone/base-unit-action-build-railroad/Rules/BuildingRailroad';
import Busy from '@civ-clone/core-unit/Rules/Busy';
import City from '@civ-clone/core-city/City';
import CityBuildRegistry from '@civ-clone/core-city-build/CityBuildRegistry';
import Created from '@civ-clone/core-city/Rules/Created';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import Player from '@civ-clone/core-player/Player';
import RuleRegistry from '@civ-clone/core-rule/RuleRegistry';
import { Settlers } from '../Units';
import TileImprovement from '@civ-clone/core-tile-improvement/TileImprovement';
import TileImprovementRegistry from '@civ-clone/core-tile-improvement/TileImprovementRegistry';
import UnitRegistry from '@civ-clone/core-unit/UnitRegistry';
import created from '../Rules/City/created';
import { expect } from 'chai';
import simpleRLELoader from '@civ-clone/simple-world-generator/tests/lib/simpleRLELoader';

// civ-clone/web-renderer#1135: Settlers at work on a square a city is then founded on stop a job that may not be done
//  on a city's square, as v474.05 checks each order every turn. A job that may be done there carries on.
describe('city:created city-square work', (): void => {
  const found = async (
    BusyType: typeof Busy,
    refused: (typeof TileImprovement)[] = [],
    // What the new city's square is given when it's founded, as civ1-city gives it a Road and Irrigation.
    given: (typeof TileImprovement)[] = []
  ): Promise<{ active: boolean; busy: boolean }> => {
    const ruleRegistry = new RuleRegistry(),
      unitRegistry = new UnitRegistry(),
      tileImprovementRegistry = new TileImprovementRegistry(),
      world = await simpleRLELoader(ruleRegistry)('9G', 3, 3),
      player = new Player(ruleRegistry),
      settlers = new Settlers(null, player, world.get(1, 1), ruleRegistry);

    ruleRegistry.register(
      ...created(
        new CityBuildRegistry(),
        new BuildPreferencesRegistry(),
        unitRegistry,
        ruleRegistry,
        tileImprovementRegistry
      ),
      new Created(
        new Effect((city: City): void =>
          given.forEach((Improvement: typeof TileImprovement): void =>
            tileImprovementRegistry.register(
              new Improvement(city.tile(), ruleRegistry)
            )
          )
        )
      ),
      // As `civ1-unit`'s `NO_RAILROAD_IN_CITIES_RULE` refuses a Railroad.
      new BuildOnCitySquare(
        new Criterion((tile, Improvement: typeof TileImprovement): boolean =>
          refused.includes(Improvement)
        ),
        new Effect((): boolean => false)
      )
    );

    unitRegistry.register(settlers);
    settlers.setActive(false);
    settlers.setBusy(new BusyType());

    new City(player, world.get(1, 1), '', ruleRegistry);

    return { active: settlers.active(), busy: settlers.busy() !== null };
  };

  it('should stop a Railroad the rules refuse on a city square', async (): Promise<void> => {
    expect(await found(BuildingRailroad, [Railroad])).eql({
      active: true,
      busy: false,
    });
  });

  it('should finish a Railroad the rules allow on a city square', async (): Promise<void> => {
    expect(await found(BuildingRailroad)).eql({ active: false, busy: true });
  });

  it('should stop a Fortress, which is never built on a city square', async (): Promise<void> => {
    expect(await found(BuildingFortress)).eql({ active: true, busy: false });
  });

  it('should stop a Road or Irrigation the new city has given its square', async (): Promise<void> => {
    expect(await found(BuildingRoad, [], [Road, Irrigation])).eql({
      active: true,
      busy: false,
    });
    expect(await found(BuildingIrrigation, [], [Road, Irrigation])).eql({
      active: true,
      busy: false,
    });
  });

  it('should finish Irrigation, which may be', async (): Promise<void> => {
    expect(await found(BuildingIrrigation, [Railroad])).eql({
      active: false,
      busy: true,
    });
  });

  it('should have the rule its id says', (): void => {
    expect(created().map((rule) => rule.id())).include(
      'civ1-unit:city/created/city-square-work'
    );
  });
});
