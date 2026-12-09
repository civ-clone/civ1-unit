import {
  Caravan,
  Diplomat,
  MechanizedInfantry,
  Musketman,
  Rifleman,
  Settlers,
  Spearman,
  Trireme,
  Warrior,
} from '../Units';
import AIClient from '@civ-clone/core-ai-client/AIClient';
import AdvanceRegistry from '@civ-clone/core-science/AdvanceRegistry';
import AvailableSpecialistRegistry from '@civ-clone/core-city/AvailableSpecialistRegistry';
import AvailableCityBuildItemsRegistry from '@civ-clone/core-city-build/AvailableCityBuildItemsRegistry';
import BronzeWorking from '@civ-clone/base-science-advance-bronzeworking/BronzeWorking';
import Buildable from '@civ-clone/core-city-build/Buildable';
import BuildingComplete from '@civ-clone/core-city-build/Rules/BulidingComplete';
import CityBuild from '@civ-clone/core-city-build/CityBuild';
import CityBuildRegistry from '@civ-clone/core-city-build/CityBuildRegistry';
import CityGrowthRegistry from '@civ-clone/core-city-growth/CityGrowthRegistry';
import CityRegistry from '@civ-clone/core-city/CityRegistry';
import Client from '@civ-clone/core-client/Client';
import ClientRegistry from '@civ-clone/core-client/ClientRegistry';
import Conscription from '@civ-clone/base-science-advance-conscription/Conscription';
import Created from '@civ-clone/core-city/Rules/Created';
import Engine from '@civ-clone/core-engine/Engine';
import Gunpowder from '@civ-clone/base-science-advance-gunpowder/Gunpowder';
import LaborUnion from '@civ-clone/base-science-advance-laborunion/LaborUnion';
import MapMaking from '@civ-clone/base-science-advance-mapmaking/MapMaking';
import PlayerResearch from '@civ-clone/core-science/PlayerResearch';
import PlayerResearchRegistry from '@civ-clone/core-science/PlayerResearchRegistry';
import PlayerWorldRegistry from '@civ-clone/core-player-world/PlayerWorldRegistry';
import { Production } from '@civ-clone/civ1-world/Yields';
import RuleRegistry from '@civ-clone/core-rule/RuleRegistry';
import SpecialistRegistry from '@civ-clone/core-city/SpecialistRegistry';
import TileImprovementRegistry from '@civ-clone/core-tile-improvement/TileImprovementRegistry';
import WorkedTileRegistry from '@civ-clone/core-city/WorkedTileRegistry';
import Trade from '@civ-clone/base-science-advance-trade/Trade';
import Unit from '@civ-clone/core-unit/Unit';
import Writing from '@civ-clone/base-science-advance-writing/Writing';
import build from '../Rules/City/build';
import buildCost from '../Rules/City/buildCost';
import buildingComplete from '../Rules/City/buildingComplete';
import cityBuildingComplete from '@civ-clone/civ1-city/Rules/City/building-complete';
import cityCreated from '@civ-clone/civ1-city/Rules/City/created';
import created from '../Rules/City/created';
import { expect } from 'chai';
import setUpCity from '@civ-clone/civ1-city/tests/lib/setUpCity';
import simpleRLELoader from '@civ-clone/simple-world-generator/tests/lib/simpleRLELoader';
import traits from '../Rules/Unit/traits';

// What a person's city chooses by itself, as v474.05's does (civ-clone/web-renderer#690, #691, #1813), and a build it
//  can no longer make (civ-clone/web-renderer#693).
describe('build rules', (): void => {
  const setUp = async (
    units: (typeof Unit)[] = [Warrior, Spearman, Musketman],
    advances: (typeof BronzeWorking)[] = [],
    // Whose city it is: a person's, a computer player's, or a player with no client yet.
    client: 'human' | 'computer' | 'none' = 'human'
  ) => {
    const ruleRegistry = new RuleRegistry(),
      availableBuildItemsRegistry = new AvailableCityBuildItemsRegistry(),
      cityBuildRegistry = new CityBuildRegistry(),
      cityGrowthRegistry = new CityGrowthRegistry(),
      cityRegistry = new CityRegistry(),
      clientRegistry = new ClientRegistry(),
      playerResearchRegistry = new PlayerResearchRegistry(),
      playerWorldRegistry = new PlayerWorldRegistry(),
      // Next to the ocean at (1, 1), for the Trireme.
      world = await simpleRLELoader(ruleRegistry)('6GO18G', 5, 5),
      city = await setUpCity({
        cityGrowthRegistry,
        playerWorldRegistry,
        ruleRegistry,
        // Settlers take a citizen.
        size: 2,
        tile: world.get(2, 2),
        world,
      }),
      cityBuild = new CityBuild(
        city,
        availableBuildItemsRegistry,
        ruleRegistry
      ),
      playerResearch = new PlayerResearch(
        city.player(),
        new AdvanceRegistry(),
        ruleRegistry
      );

    availableBuildItemsRegistry.register(
      ...(units as unknown as (typeof Buildable)[])
    );
    cityBuildRegistry.register(cityBuild);
    cityRegistry.register(city);
    playerResearchRegistry.register(playerResearch);
    advances.forEach((Advance) => playerResearch.addAdvance(Advance));

    if (client !== 'none') {
      clientRegistry.register(
        client === 'human'
          ? new Client(city.player())
          : new AIClient(city.player())
      );
    }

    ruleRegistry.register(
      // The Civ1 unit traits, which the rules below ask units about.
      ...traits(),
      ...build(playerResearchRegistry),
      ...buildCost(),
      ...buildingComplete(cityGrowthRegistry, clientRegistry),
      ...created(cityBuildRegistry, clientRegistry)
    );

    const complete = (UnitType: typeof Unit): void => {
      cityBuild.build(UnitType as unknown as typeof Buildable);
      cityBuild.add(new Production(cityBuild.remaining()));
      cityBuild.check();
    };

    return {
      availableBuildItemsRegistry,
      city,
      cityBuild,
      cityBuildRegistry,
      cityGrowthRegistry,
      cityRegistry,
      playerWorldRegistry,
      complete,
      playerResearch,
      ruleRegistry,
    };
  };

  describe("a person's city builds another of the same (civ-clone/web-renderer#690, #1813)", (): void => {
    (
      [
        [Warrior, []],
        [Trireme, [MapMaking]],
        [Settlers, []],
        [Caravan, [Trade]],
        [Diplomat, [Writing]],
      ] as [typeof Unit, (typeof BronzeWorking)[]][]
    ).forEach(([UnitType, advances]) =>
      it(`should build another ${UnitType.name}`, async (): Promise<void> => {
        const { cityBuild, complete } = await setUp([UnitType], advances);

        complete(UnitType);

        expect(cityBuild.building()!.item()).equal(UnitType);
        expect(cityBuild.progress().value()).equal(0);
        expect(cityBuild.cleared()).null;
      })
    );

    (
      [
        ['a computer player', 'computer'],
        ['a player with no client', 'none'],
      ] as [string, 'computer' | 'none'][]
    ).forEach(([whose, client]) =>
      [Warrior, Settlers].forEach((UnitType) =>
        it(`should leave ${whose}'s city to choose again after ${UnitType.name}`, async (): Promise<void> => {
          const { cityBuild, complete } = await setUp(
            [Warrior, Settlers],
            [],
            client
          );

          complete(UnitType);

          expect(cityBuild.building()).null;
          expect(cityBuild.cleared()).eql({
            reason: 'completed',
            item: UnitType,
          });
        })
      )
    );

    it('should already be building the next when civ1-city announces the last, so it can go unannounced', async (): Promise<void> => {
      const { cityBuild, complete, ruleRegistry } = await setUp(),
        engine = new Engine(),
        buildingAtAnnouncement: unknown[] = [];

      // civ1-city's ahead of civ1-unit's, as a game registers them, so only the priority can put the repeat first.
      const unitRules = ruleRegistry.get(BuildingComplete);

      ruleRegistry.unregister(...unitRules);
      ruleRegistry.register(
        ...cityBuildingComplete(engine, ruleRegistry),
        ...unitRules
      );
      engine.on('city:building-complete', (announced: CityBuild): void => {
        buildingAtAnnouncement.push(announced.building()?.item() ?? null);
      });

      complete(Warrior);

      expect(buildingAtAnnouncement).eql([Warrior]);
    });

    it('should leave a city on Auto to choose for itself', async (): Promise<void> => {
      const { cityBuild, complete } = await setUp();

      cityBuild.setAuto(true);

      complete(Warrior);

      expect(cityBuild.building()).null;
    });

    it('should leave the choice to the player once the unit can no longer be built', async (): Promise<void> => {
      const { availableBuildItemsRegistry, cityBuild } = await setUp();

      cityBuild.build(Warrior as unknown as typeof Buildable);
      availableBuildItemsRegistry.unregister(
        Warrior as unknown as typeof Buildable
      );
      cityBuild.add(new Production(cityBuild.remaining()));
      cityBuild.check();

      expect(cityBuild.building()).null;
      expect(cityBuild.cleared()).eql({ reason: 'completed', item: Warrior });
    });

    // The queue is the player's own order for this city, so it comes before the standing one
    //  (civ-clone/web-renderer#774, #877).
    it('should build what is queued next, not another of the same', async (): Promise<void> => {
      const { cityBuild } = await setUp([Warrior, Trireme], [MapMaking]);

      cityBuild.build(Warrior as unknown as typeof Buildable);
      cityBuild.enqueue(Trireme as unknown as typeof Buildable);
      cityBuild.add(new Production(cityBuild.remaining()));
      cityBuild.check();

      expect(cityBuild.building()!.item()).equal(Trireme);
      expect(cityBuild.queued()).eql([]);
    });

    it('should build another of the same once the queue is empty', async (): Promise<void> => {
      const { cityBuild } = await setUp([Warrior, Trireme], [MapMaking]);

      cityBuild.build(Warrior as unknown as typeof Buildable);
      cityBuild.enqueue(Trireme as unknown as typeof Buildable);

      [Warrior, Trireme].forEach((): void => {
        cityBuild.add(new Production(cityBuild.remaining()));
        cityBuild.check();
      });

      expect(cityBuild.building()!.item()).equal(Trireme);
      expect(cityBuild.progress().value()).equal(0);
      expect(cityBuild.queued()).eql([]);
    });

    it('should build another of the same when nothing queued can be built any more, and still say what was dropped', async (): Promise<void> => {
      const { availableBuildItemsRegistry, cityBuild } = await setUp(
        [Warrior, Trireme],
        [MapMaking]
      );

      cityBuild.build(Warrior as unknown as typeof Buildable);
      cityBuild.enqueue(Trireme as unknown as typeof Buildable);
      availableBuildItemsRegistry.unregister(
        Trireme as unknown as typeof Buildable
      );
      cityBuild.add(new Production(cityBuild.remaining()));
      cityBuild.check();

      expect(cityBuild.building()!.item()).equal(Warrior);
      expect(cityBuild.queued()).eql([]);
      expect(cityBuild.queueDropped()).eql([Trireme]);
    });
  });

  describe("a person's new city starts on a defender (civ-clone/web-renderer#691, #1813)", (): void => {
    const units = [
      Warrior,
      Spearman,
      Musketman,
      Rifleman,
      MechanizedInfantry,
      Settlers,
    ];

    // As v474.05's `CITY.C`: Militia, Musketeers with Gunpowder, Riflemen with Conscription, and nothing better.
    (
      [
        [[], Warrior],
        [[BronzeWorking], Warrior],
        [[BronzeWorking, Gunpowder], Musketman],
        [[Gunpowder, Conscription], Rifleman],
        [[Gunpowder, Conscription, LaborUnion], Rifleman],
      ] as [(typeof BronzeWorking)[], typeof Unit][]
    ).forEach(([advances, Expected]) =>
      it(`should start on ${Expected.name} knowing ${
        advances.map((Advance) => Advance.name).join(', ') || 'nothing'
      }`, async (): Promise<void> => {
        const { city, cityBuild, ruleRegistry } = await setUp(units, advances);

        ruleRegistry.process(Created, city);

        expect(cityBuild.building()!.item()).equal(Expected);
      })
    );

    (
      [
        ['a computer player', 'computer'],
        ['a player with no client', 'none'],
      ] as [string, 'computer' | 'none'][]
    ).forEach(([whose, client]) =>
      it(`should leave ${whose}'s new city to its own choice`, async (): Promise<void> => {
        const { city, cityBuild, ruleRegistry } = await setUp(
          units,
          [],
          client
        );

        ruleRegistry.process(Created, city);

        expect(cityBuild.building()).null;
      })
    );

    // As in play: civ1-city registers the city's build in a `Created` rule of its own, and every `Created` rule's
    //  criteria are checked before any of them runs, so this one can't ask for the build in a criterion.
    it("should start on a defender when the city's build is registered by civ1-city's own Created rules", async (): Promise<void> => {
      const {
        availableBuildItemsRegistry,
        city,
        cityBuild,
        cityBuildRegistry,
        cityGrowthRegistry,
        cityRegistry,
        playerWorldRegistry,
        ruleRegistry,
      } = await setUp(units);

      // civ1-city's rules register the city's build and growth themselves.
      cityBuildRegistry.unregister(cityBuild);
      cityGrowthRegistry.unregister(cityGrowthRegistry.getByCity(city));

      ruleRegistry.register(
        // Each registry its own, so nothing is left in the shared ones for the tests that follow.
        ...cityCreated(
          new TileImprovementRegistry(),
          cityBuildRegistry,
          cityGrowthRegistry,
          cityRegistry,
          playerWorldRegistry,
          ruleRegistry,
          availableBuildItemsRegistry,
          new Engine(),
          new WorkedTileRegistry(),
          new SpecialistRegistry(),
          new AvailableSpecialistRegistry()
        )
      );

      ruleRegistry.process(Created, city);

      expect(cityBuildRegistry.getByCity(city).building()!.item()).equal(
        Warrior
      );
    });

    it('should not replace a build the ruleset has already chosen', async (): Promise<void> => {
      const { city, cityBuild, ruleRegistry } = await setUp(units);

      cityBuild.build(Settlers as unknown as typeof Buildable);
      ruleRegistry.process(Created, city);

      expect(cityBuild.building()!.item()).equal(Settlers);
    });

    it('should leave the choice to the player when no defender can be built', async (): Promise<void> => {
      const { city, cityBuild, ruleRegistry } = await setUp([Settlers]);

      ruleRegistry.process(Created, city);

      expect(cityBuild.building()).null;
    });
  });

  // Dropping a build a discovery made obsolete is `civ1-enhanced`'s rule now (civ-clone/web-renderer#693, #954). Here,
  //  as v474.05, the city goes on building it, and finishes it.
  describe('a build that a discovery makes obsolete', (): void => {
    it('should go on building Spearman after Gunpowder is discovered, and finish it', async (): Promise<void> => {
      const { cityBuild, playerResearch } = await setUp(undefined, [
        BronzeWorking,
      ]);

      cityBuild.build(Spearman as unknown as typeof Buildable);
      cityBuild.add(new Production(5));
      playerResearch.addAdvance(Gunpowder);

      expect(cityBuild.building()!.item()).equal(Spearman);
      expect(cityBuild.progress().value()).equal(5);
      expect(cityBuild.available().some((item) => item.item() === Spearman))
        .false;

      cityBuild.add(new Production(cityBuild.remaining()));

      expect(cityBuild.check()).instanceOf(Spearman);
      expect(cityBuild.cleared()).eql({ reason: 'completed', item: Spearman });
    });
  });
});
