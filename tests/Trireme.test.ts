import Stowed from '@civ-clone/base-unit-action-embark/Busy/Stowed';
import {
  Attack,
  CaptureCity,
  Disembark,
  Embark,
  Move,
  SneakAttack,
  Unload,
} from '../Actions';
import { Grassland, Ocean } from '@civ-clone/civ1-world/Terrains';
import { Land, Water } from '@civ-clone/core-terrain/Types';
import { Caravan, Diplomat, Trireme, Warrior } from '../Units';
import Action from '@civ-clone/core-unit/Action';
import { Peace } from '@civ-clone/library-diplomacy/Declarations';
import { instance as interactionRegistryInstance } from '@civ-clone/core-diplomacy/InteractionRegistry';
import City from '@civ-clone/core-city/City';
import CityNameRegistry from '@civ-clone/core-civilization/CityNameRegistry';
import CityRegistry from '@civ-clone/core-city/CityRegistry';
import Loader from '@civ-clone/simple-world-generator/tests/lib/Loader';
import Player from '@civ-clone/core-player/Player';
import RuleRegistry from '@civ-clone/core-rule/RuleRegistry';
import TerrainFeatureRegistry from '@civ-clone/core-terrain-feature/TerrainFeatureRegistry';
import TileImprovementRegistry from '@civ-clone/core-tile-improvement/TileImprovementRegistry';
import TransportRegistry from '@civ-clone/core-unit-transport/TransportRegistry';
import Unit from '@civ-clone/core-unit/Unit';
import UnitImprovementRegistry from '@civ-clone/core-unit-improvement/UnitImprovementRegistry';
import UnitRegistry from '@civ-clone/core-unit/UnitRegistry';
import World from '@civ-clone/core-world/World';
import action from '../Rules/Unit/action';
import created from '../Rules/Unit/created';
import destroyed from '../Rules/Unit/destroyed';
import { expect } from 'chai';
import lostAtSea from '../Rules/Unit/lostAtSea';
import moved from '../Rules/Unit/moved';
import movementCost from '../Rules/Unit/movementCost';
import stowed from '../Rules/Unit/stowed';
import unitYield from '../Rules/Unit/yield';
import validateMove from '../Rules/Unit/validateMove';
import traits from '../Rules/Unit/traits';

export const generateIslands: (
  ruleRegistry: RuleRegistry
) => Promise<World> = async (ruleRegistry: RuleRegistry): Promise<World> => {
  const generator = new Loader(8, 8, [
      [new Ocean()],
      [new Ocean()],
      [new Ocean()],
      [new Ocean()],
      [new Ocean()],
      [new Ocean()],
      [new Ocean()],
      [new Ocean()],
      [new Ocean()],
      [new Grassland()],
      [new Ocean()],
      [new Ocean()],
      [new Ocean()],
      [new Ocean()],
      [new Ocean()],
      [new Ocean()],
      [new Ocean()],
      [new Ocean()],
      [new Ocean()],
      [new Ocean()],
      [new Ocean()],
      [new Ocean()],
      [new Ocean()],
      [new Ocean()],
      [new Ocean()],
      [new Ocean()],
      [new Ocean()],
      [new Ocean()],
      [new Ocean()],
      [new Ocean()],
      [new Ocean()],
      [new Ocean()],
      [new Ocean()],
      [new Ocean()],
      [new Ocean()],
      [new Ocean()],
      [new Ocean()],
      [new Ocean()],
      [new Ocean()],
      [new Ocean()],
      [new Ocean()],
      [new Ocean()],
      [new Ocean()],
      [new Ocean()],
      [new Ocean()],
      [new Ocean()],
      [new Ocean()],
      [new Ocean()],
      [new Ocean()],
      [new Ocean()],
      [new Ocean()],
      [new Ocean()],
      [new Ocean()],
      [new Ocean()],
      [new Grassland()],
      [new Ocean()],
      [new Ocean()],
      [new Ocean()],
      [new Ocean()],
      [new Ocean()],
      [new Ocean()],
      [new Ocean()],
      [new Ocean()],
      [new Ocean()],
    ]),
    world = new World(generator, ruleRegistry);

  await world.build();

  for (let i = 0; i < 64; i++) {
    expect(world.get(i % 8, Math.floor(i / 8)).terrain()).to.instanceof(
      i === 9 || i === 54 ? Land : Water
    );
  }

  return world;
};

describe('Trireme', (): void => {
  const cityNameRegistry = new CityNameRegistry(),
    cityRegistry = new CityRegistry(),
    ruleRegistry = new RuleRegistry(),
    transportRegistry = new TransportRegistry(),
    terrainFeatureRegistry = new TerrainFeatureRegistry(),
    tileImprovementRegistry = new TileImprovementRegistry(),
    unitRegistry = new UnitRegistry(),
    unitImprovementRegistry = new UnitImprovementRegistry();

  ruleRegistry.register(
    // The Civ1 unit traits, which the rules below ask units about.
    ...traits(),
    ...action(
      cityNameRegistry,
      cityRegistry,
      ruleRegistry,
      tileImprovementRegistry,
      unitImprovementRegistry,
      unitRegistry,
      terrainFeatureRegistry,
      transportRegistry
    ),
    ...created(unitRegistry),
    ...destroyed(unitRegistry),
    ...lostAtSea(),
    ...moved(transportRegistry, ruleRegistry),
    ...movementCost(tileImprovementRegistry, transportRegistry),
    ...stowed(),
    ...unitYield(unitImprovementRegistry),
    ...validateMove()
  );

  it('should be able to move across water', async (): Promise<void> => {
    const world = await generateIslands(ruleRegistry),
      tile = world.get(2, 2),
      player = new Player(),
      transport = new Trireme(
        null,
        player,
        tile,
        ruleRegistry,
        transportRegistry
      ),
      to = world.get(3, 3);

    expect(tile).to.equal(world.get(2, 2));
    expect(
      transport
        .actions(to)
        .some((action: Action): boolean => action instanceof Move)
    ).to.true;

    unitRegistry.unregister(transport as Unit);
  });

  it('should be possible to stow other units on it', async (): Promise<void> => {
    const world = await generateIslands(ruleRegistry),
      tile = world.get(2, 2),
      player = new Player(),
      transport = new Trireme(
        null,
        player,
        tile,
        ruleRegistry,
        transportRegistry
      ),
      unit = new Warrior(null, player, world.get(1, 1), ruleRegistry);

    unitRegistry.register(transport as Unit, unit);

    const [embark] = unit
      .actions(tile)
      .filter((action: Action): boolean => action instanceof Embark);

    expect(embark).to.instanceof(Embark);

    embark.perform(unitRegistry);

    expect(transport.hasCargo()).to.true;
    expect(transport.cargo().includes(unit)).to.true;
    expect(transportRegistry.getByUnit(unit).transport()).to.equal(transport);

    unitRegistry.unregister(transport as Unit, unit);
  });

  it('should be possible to transport units', async (): Promise<void> => {
    const world = await generateIslands(ruleRegistry),
      tile = world.get(2, 2),
      player = new Player(),
      transport = new Trireme(
        null,
        player,
        tile,
        ruleRegistry,
        transportRegistry
      ),
      unit = new Warrior(null, player, world.get(1, 1), ruleRegistry),
      to = world.get(2, 2);

    unitRegistry.register(transport as Unit, unit);

    const [embark] = unit
      .actions(to)
      .filter((action: Action): boolean => action instanceof Embark);

    embark.perform(unitRegistry);

    expect(unit.tile()).to.equal(transport.tile());

    const [move1] = transport
      .actions(world.get(3, 3))
      .filter((action: Action): boolean => action instanceof Move);

    expect(move1).to.instanceof(Move);

    transport.action(move1);

    expect(transport.tile()).to.equal(world.get(3, 3));
    expect(unit.tile()).to.equal(world.get(3, 3));

    const [move2] = transport
      .actions(world.get(4, 4))
      .filter((action: Action): boolean => action instanceof Move);

    expect(move2).to.instanceof(Move);

    transport.action(move2);

    expect(transport.tile()).to.equal(world.get(4, 4));
    expect(unit.tile()).to.equal(world.get(4, 4));

    const [move3] = transport
      .actions(world.get(5, 5))
      .filter((action: Action): boolean => action instanceof Move);

    expect(move3).to.instanceof(Move);

    transport.action(move3);

    expect(transport.tile()).to.equal(world.get(5, 5));
    expect(unit.tile()).to.equal(world.get(5, 5));
    expect(transport.moves().value()).to.equal(0);

    transport.moves().add(transport.movement());

    const [unload] = transport
      .actions()
      .filter((action: Action): boolean => action instanceof Unload);

    expect(unload).to.instanceof(Unload);

    transport.action(unload);

    const [disembark] = unit.actions(world.get(6, 6));

    expect(disembark).to.instanceof(Disembark);

    unit.action(disembark);

    expect(unit.tile()).to.equal(world.get(6, 6));

    unitRegistry.unregister(transport as Unit, unit);
  });

  // civ-clone/web-renderer#1109: a unit asleep aboard (`Stowed`) that disembarks is woken, as one that walks off a
  //  ship is (`moved/take-off`), so it asks for orders ashore.
  it('should wake a unit asleep aboard when it disembarks', async (): Promise<void> => {
    const world = await generateIslands(ruleRegistry),
      player = new Player(),
      transport = new Trireme(
        null,
        player,
        world.get(2, 2),
        ruleRegistry,
        transportRegistry
      ),
      unit = new Warrior(null, player, world.get(1, 1), ruleRegistry);

    unitRegistry.register(transport as Unit, unit);

    const [embark] = unit
      .actions(world.get(2, 2))
      .filter((action: Action): boolean => action instanceof Embark);

    embark.perform(unitRegistry);
    // Boarding puts it to sleep aboard.
    expect(unit.busy()).instanceof(Stowed);
    unit.moves().add(unit.movement());

    const [disembark] = unit
      .actions(world.get(1, 1))
      .filter((action: Action): boolean => action instanceof Disembark);

    expect(disembark).to.instanceof(Disembark);

    unit.action(disembark);

    expect(unit.tile()).to.equal(world.get(1, 1));
    expect(unit.busy()).not.instanceof(Stowed);
    expect(transportRegistry.hasUnit(unit)).false;

    unitRegistry.unregister(transport as Unit, unit);
  });

  it('should be possible to Attack a defended enemy city', async (): Promise<void> => {
    const world = await generateIslands(ruleRegistry),
      tile = world.get(2, 2),
      player = new Player(),
      enemy = new Player(),
      transport = new Trireme(
        null,
        player,
        tile,
        ruleRegistry,
        transportRegistry
      ),
      city = new City(enemy, world.get(1, 1), '', ruleRegistry),
      unit = new Warrior(null, enemy, world.get(1, 1), ruleRegistry);

    cityRegistry.register(city);
    unitRegistry.register(transport as Unit, unit);

    expect(
      transport
        .actions(city.tile())
        .some((action: Action): boolean => action instanceof Attack)
    ).to.true;

    cityRegistry.unregister(city);
    unitRegistry.unregister(transport as Unit, unit);
  });

  it("shouldn't let a land unit aboard attack, as v474.05 doesn't (*AMPHIB)", async (): Promise<void> => {
    const world = await generateIslands(ruleRegistry),
      player = new Player(),
      enemy = new Player(),
      transport = new Trireme(
        null,
        player,
        world.get(2, 2),
        ruleRegistry,
        transportRegistry
      ),
      unit = new Warrior(null, player, world.get(1, 1), ruleRegistry);

    unitRegistry.register(transport as Unit, unit);

    const [embark] = unit
      .actions(world.get(2, 2))
      .filter((action: Action): boolean => action instanceof Embark);

    embark.perform(unitRegistry);
    unit.moves().add(unit.movement());

    // A defended city, then a unit in the open, on the island it sailed from.
    const city = new City(enemy, world.get(1, 1), '', ruleRegistry),
      defender = new Warrior(null, enemy, world.get(1, 1), ruleRegistry);

    unitRegistry.register(defender);
    cityRegistry.register(city);

    const attacks = (): boolean =>
      unit.actions(world.get(1, 1)).some(
        (action: Action): boolean =>
          action instanceof Attack ||
          action instanceof SneakAttack ||
          // Nor can it step in beside them: v474.05 refuses the step outright.
          action instanceof Disembark
      );

    expect(attacks()).false;

    cityRegistry.unregister(city);

    expect(attacks()).false;

    // The ship itself still can.
    expect(
      transport
        .actions(world.get(1, 1))
        .some((action: Action): boolean => action instanceof Attack)
    ).true;

    unitRegistry.unregister(transport as Unit, unit, defender);
  });

  // As v474.05's "*AMPHIB": a land unit on Ocean can't step onto another player's units, at peace or not, nor walk into
  //  another player's empty city, which it takes instead. Onto its own units and into its own city, it lands.
  it("shouldn't let a land unit aboard step onto a partner's units, or walk into a rival's empty city, but lands among its own", async (): Promise<void> => {
    const world = await generateIslands(ruleRegistry),
      player = new Player(),
      partner = new Player(),
      transport = new Trireme(
        null,
        player,
        world.get(2, 2),
        ruleRegistry,
        transportRegistry
      ),
      unit = new Warrior(null, player, world.get(1, 1), ruleRegistry),
      peace = new Peace(player, partner, ruleRegistry);

    unitRegistry.register(transport as Unit, unit);

    const [embark] = unit
      .actions(world.get(2, 2))
      .filter((action: Action): boolean => action instanceof Embark);

    embark.perform(unitRegistry);
    unit.moves().add(unit.movement());

    const offered = (): string[] =>
      unit
        .actions(world.get(1, 1))
        .map((action: Action): string => action.constructor.name);

    // A partner's unit: no attack, sneak or not, and no landing beside it.
    interactionRegistryInstance.register(peace);

    const partnerUnit = new Warrior(
      null,
      partner,
      world.get(1, 1),
      ruleRegistry
    );

    unitRegistry.register(partnerUnit);

    ['Attack', 'SneakAttack', 'Disembark'].forEach((name: string): void =>
      expect(offered()).not.include(name)
    );

    unitRegistry.unregister(partnerUnit);
    interactionRegistryInstance.unregister(peace);

    // A rival's empty city: taken, not walked into.
    const rivalCity = new City(partner, world.get(1, 1), '', ruleRegistry);

    cityRegistry.register(rivalCity);

    expect(offered()).include('CaptureCity');
    expect(offered()).not.include('Disembark');

    cityRegistry.unregister(rivalCity);

    // Its own unit, then its own city with that unit in it: it lands.
    const ownUnit = new Warrior(null, player, world.get(1, 1), ruleRegistry),
      ownCity = new City(player, world.get(1, 1), '', ruleRegistry);

    unitRegistry.register(ownUnit);

    expect(offered()).include('Disembark');

    cityRegistry.register(ownCity);

    expect(offered()).include('Disembark');

    cityRegistry.unregister(ownCity);
    unitRegistry.unregister(transport as Unit, unit, ownUnit);
  });

  // civ-clone/web-renderer#1619: v474.05 asks about a treaty only for a move from land (`CONTROL.C` ~868), and its
  //  capture (`capunit`) checks none, so a partner's empty city is taken from a ship with the treaty kept.
  it("should take a partner's empty city from a ship without breaking the treaty", async (): Promise<void> => {
    const world = await generateIslands(ruleRegistry),
      player = new Player(),
      partner = new Player(),
      transport = new Trireme(
        null,
        player,
        world.get(2, 2),
        ruleRegistry,
        transportRegistry
      ),
      unit = new Warrior(null, player, world.get(1, 1), ruleRegistry),
      peace = new Peace(player, partner, ruleRegistry);

    unitRegistry.register(transport as Unit, unit);

    const [embark] = unit
      .actions(world.get(2, 2))
      .filter((action: Action): boolean => action instanceof Embark);

    embark.perform(unitRegistry);
    unit.moves().add(unit.movement());

    interactionRegistryInstance.register(peace);

    const partnerCity = new City(partner, world.get(1, 1), '', ruleRegistry);

    cityRegistry.register(partnerCity);

    const offered = unit
      .actions(world.get(1, 1))
      .map((action: Action): string => action.constructor.name);

    expect(offered).include('CaptureCity');
    ['SneakCaptureCity', 'Disembark'].forEach((name: string): void =>
      expect(offered).not.include(name)
    );

    const [capture] = unit
      .actions(world.get(1, 1))
      .filter(
        (action: Action): boolean => action.constructor.name === 'CaptureCity'
      );

    capture.perform();

    expect(partnerCity.player()).equal(player);
    expect(unit.tile()).equal(world.get(1, 1));
    expect(peace.active()).true;

    cityRegistry.unregister(partnerCity);
    interactionRegistryInstance.unregister(peace);
    unitRegistry.unregister(transport as Unit, unit);
  });

  // civ-clone/web-renderer#1618: v474.05 stops a Diplomat or a Caravan aboard before its menu at another player's city
  //  (`CONTROL.C` ~681, `townbuf[uk].owner != civ && iw == 10`), so none of their actions is offered from a ship.
  it("shouldn't let a Diplomat or a Caravan aboard act on another player's city", async (): Promise<void> => {
    const world = await generateIslands(ruleRegistry),
      player = new Player(),
      rival = new Player(),
      home = new City(player, world.get(6, 6), '', ruleRegistry),
      transport = new Trireme(
        null,
        player,
        world.get(2, 2),
        ruleRegistry,
        transportRegistry
      ),
      diplomat = new Diplomat(home, player, world.get(1, 1), ruleRegistry),
      caravan = new Caravan(home, player, world.get(1, 1), ruleRegistry);

    cityRegistry.register(home);
    unitRegistry.register(transport as Unit, diplomat, caravan);

    [diplomat, caravan].forEach((unit: Unit): void => {
      const [embark] = unit
        .actions(world.get(2, 2))
        .filter((action: Action): boolean => action instanceof Embark);

      embark.perform(unitRegistry);
      unit.moves().add(unit.movement());
    });

    const rivalCity = new City(rival, world.get(1, 1), '', ruleRegistry);

    cityRegistry.register(rivalCity);

    [diplomat, caravan].forEach((unit: Unit): void => {
      expect(transportRegistry.getByUnit(unit).transport()).equal(transport);

      const offered = unit
        .actions(world.get(1, 1))
        .map((action: Action): string => action.constructor.name);

      [
        'StealTechnology',
        'SneakStealTechnology',
        'EstablishEmbassy',
        'InvestigateCity',
        'IndustrialSabotage',
        'InciteRevolt',
        'SneakInciteRevolt',
        'SubvertCity',
        'MeetWithLeader',
        'EstablishTradeRoute',
        'CaptureCity',
        'Disembark',
      ].forEach((name: string): void => expect(offered).not.include(name));
    });

    // Into its own city, the Diplomat lands. (The Caravan would be asked about a route to it, which needs the city's
    //  build.)
    cityRegistry.unregister(rivalCity);

    const ownCity = new City(player, world.get(1, 1), '', ruleRegistry);

    cityRegistry.register(ownCity);

    expect(
      diplomat
        .actions(world.get(1, 1))
        .map((action: Action): string => action.constructor.name)
    ).include('Disembark');

    cityRegistry.unregister(home, ownCity);
    unitRegistry.unregister(transport as Unit, diplomat, caravan);
  });

  it('should be possible to Attack an enemy unit', async (): Promise<void> => {
    const world = await generateIslands(ruleRegistry),
      tile = world.get(2, 2),
      player = new Player(),
      enemy = new Player(),
      transport = new Trireme(null, player, tile, ruleRegistry),
      unit = new Warrior(null, enemy, world.get(1, 1), ruleRegistry);

    unitRegistry.register(transport as Unit, unit);

    expect(
      transport
        .actions(unit.tile())
        .some((action: Action): boolean => action instanceof Attack)
    ).to.true;

    unitRegistry.unregister(transport as Unit, unit);
  });

  it('should not be possible to Attack an undefended enemy city', async (): Promise<void> => {
    const world = await generateIslands(ruleRegistry),
      tile = world.get(2, 2),
      player = new Player(),
      enemy = new Player(),
      transport = new Trireme(null, player, tile, ruleRegistry),
      city = new City(enemy, world.get(1, 1), '', ruleRegistry);

    cityRegistry.register(city);
    unitRegistry.register(transport as Unit);

    expect(
      transport
        .actions(city.tile())
        .some((action: Action): boolean => action instanceof Attack)
    ).to.false;

    expect(
      transport
        .actions(city.tile())
        .some((action: Action): boolean => action instanceof CaptureCity)
    ).to.false;

    cityRegistry.unregister(city);
    unitRegistry.unregister(transport as Unit);
  });

  it('should be possible to enter a friendly city', async (): Promise<void> => {
    const world = await generateIslands(ruleRegistry),
      tile = world.get(2, 2),
      player = new Player(),
      transport = new Trireme(null, player, tile, ruleRegistry),
      city = new City(player, world.get(1, 1), '', ruleRegistry);

    cityRegistry.register(city);
    unitRegistry.register(transport as Unit);

    const [move] = transport
      .actions(city.tile())
      .filter((action: Action): boolean => action instanceof Move);

    expect(move).instanceof(Move);

    move.perform();

    expect(transport.tile()).equal(city.tile());

    transport.setActive();
    transport.moves().set(transport.movement());

    expect(
      transport
        .actions(tile)
        .some((action: Action): boolean => action instanceof Move)
    ).true;

    cityRegistry.unregister(city);
    unitRegistry.unregister(transport as Unit);
  });

  it('should be become lost at sea if ending turn away from the coast with a low number from the  random number generator', async (): Promise<void> => {
    const ruleRegistry = new RuleRegistry(),
      world = await generateIslands(ruleRegistry),
      player = new Player(),
      unit = new Trireme(null, player, world.get(2, 2), ruleRegistry);

    ruleRegistry.register(
      // The Civ1 unit traits, which the rules below ask units about.
      ...traits(),
      ...action(
        cityNameRegistry,
        cityRegistry,
        ruleRegistry,
        tileImprovementRegistry,
        unitImprovementRegistry,
        unitRegistry,
        terrainFeatureRegistry,
        transportRegistry
      ),
      ...created(unitRegistry),
      ...destroyed(unitRegistry),
      ...lostAtSea(),
      ...moved(transportRegistry, ruleRegistry, (): number => 0),
      ...movementCost(tileImprovementRegistry, transportRegistry),
      ...unitYield(unitImprovementRegistry),
      ...validateMove()
    );

    unit.moves().set(2);

    const move1 = new Move(
      unit.tile(),
      world.get(3, 3),
      unit as Unit,
      ruleRegistry
    );

    expect(move1.perform()).to.true;

    const move2 = new Move(
      unit.tile(),
      world.get(4, 4),
      unit as Unit,
      ruleRegistry
    );

    expect(move2.perform()).to.true;

    expect(unit.destroyed()).to.true;
  });

  it('should not be become lost at sea if ending turn away from the coast with a high number from the  random number generator', async (): Promise<void> => {
    const ruleRegistry = new RuleRegistry(),
      world = await generateIslands(ruleRegistry),
      tile = world.get(2, 2),
      player = new Player(),
      unit = new Trireme(null, player, tile, ruleRegistry);

    ruleRegistry.register(
      // The Civ1 unit traits, which the rules below ask units about.
      ...traits(),
      ...action(
        cityNameRegistry,
        cityRegistry,
        ruleRegistry,
        tileImprovementRegistry,
        unitImprovementRegistry,
        unitRegistry,
        terrainFeatureRegistry,
        transportRegistry
      ),
      ...created(unitRegistry),
      ...destroyed(unitRegistry),
      ...lostAtSea(),
      ...moved(transportRegistry, ruleRegistry, (): number => 1),
      ...movementCost(tileImprovementRegistry, transportRegistry),
      ...unitYield(unitImprovementRegistry),
      ...validateMove()
    );

    unit.moves().set(2);

    const move1 = new Move(
      unit.tile(),
      world.get(3, 3),
      unit as Unit,
      ruleRegistry
    );

    expect(move1.perform()).to.true;

    const move2 = new Move(
      unit.tile(),
      world.get(4, 4),
      unit as Unit,
      ruleRegistry
    );

    expect(move2.perform()).to.true;

    expect(unit.destroyed()).to.false;
  });
});
