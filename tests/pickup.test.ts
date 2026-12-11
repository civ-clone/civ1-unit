import { Carrier, Fighter, Transport, Trireme, Warrior } from '../Units';
import Busy from '@civ-clone/core-unit/Rules/Busy';
import { Grassland, Ocean } from '@civ-clone/civ1-world/Terrains';
import City from '@civ-clone/core-city/City';
import CityRegistry from '@civ-clone/core-city/CityRegistry';
import FillGenerator from '@civ-clone/simple-world-generator/tests/lib/FillGenerator';
import { Move } from '../Actions';
import Player from '@civ-clone/core-player/Player';
import RuleRegistry from '@civ-clone/core-rule/RuleRegistry';
import Stowed from '@civ-clone/base-unit-action-embark/Busy/Stowed';
import Terrain from '@civ-clone/core-terrain/Terrain';
import TileImprovementRegistry from '@civ-clone/core-tile-improvement/TileImprovementRegistry';
import TransportRegistry from '@civ-clone/core-unit-transport/TransportRegistry';
import Unit from '@civ-clone/core-unit/Unit';
import UnitImprovementRegistry from '@civ-clone/core-unit-improvement/UnitImprovementRegistry';
import UnitRegistry from '@civ-clone/core-unit/UnitRegistry';
import World from '@civ-clone/core-world/World';
import canStow from '../Rules/Unit/canStow';
import { expect } from 'chai';
import moved from '../Rules/Unit/moved';
import movementCost from '../Rules/Unit/movementCost';
import { sleeping } from '@civ-clone/base-unit-action-sleep/Sleep';
import stowed from '../Rules/Unit/stowed';
import unitYield from '../Rules/Unit/yield';
import validateMove from '../Rules/Unit/validateMove';
import traits from '../Rules/Unit/traits';

// A transport that moves onto its player's units picks some of them up (civ-clone/web-renderer#263).
describe('pickup', (): void => {
  const setUp = async (TerrainType: typeof Terrain = Ocean) => {
    const ruleRegistry = new RuleRegistry(),
      cityRegistry = new CityRegistry(),
      transportRegistry = new TransportRegistry(),
      unitRegistry = new UnitRegistry(),
      player = new Player(ruleRegistry),
      enemy = new Player(ruleRegistry),
      world = new World(new FillGenerator(5, 5, TerrainType), ruleRegistry);

    ruleRegistry.register(
      // The Civ1 unit traits, which the rules below ask units about.
      ...traits(),
      ...canStow(),
      ...moved(
        transportRegistry,
        ruleRegistry,
        (): number => 1,
        undefined,
        cityRegistry,
        undefined,
        undefined,
        unitRegistry
      ),
      ...movementCost(new TileImprovementRegistry(), transportRegistry),
      ...stowed(),
      ...unitYield(
        new UnitImprovementRegistry(),
        ruleRegistry,
        transportRegistry
      ),
      ...validateMove((): number => 1)
    );

    await world.build();

    const create = <T extends Unit>(
        UnitType: new (...args: any[]) => T,
        x: number,
        owner: Player = player
      ): T => {
        const unit = new UnitType(
          null,
          owner,
          world.get(x, 2),
          ruleRegistry,
          transportRegistry
        );

        unitRegistry.register(unit);
        unit.moves().set(unit.movement());

        return unit;
      },
      sail = (transport: Unit, x: number): void => {
        expect(
          new Move(
            transport.tile(),
            world.get(x, 2),
            transport,
            ruleRegistry
          ).perform()
        ).true;
      },
      addCity = (x: number): City => {
        const city = new City(player, world.get(x, 2), '', ruleRegistry);

        cityRegistry.register(city);

        return city;
      };

    return {
      addCity,
      create,
      enemy,
      sail,
      transportRegistry,
      unitRegistry,
    };
  };

  it('should pick up an aircraft that a Carrier moves onto', async (): Promise<void> => {
    const { create, sail } = await setUp(),
      carrier = create(Carrier, 1),
      fighter = create(Fighter, 2);

    sail(carrier, 2);

    expect(carrier.cargo().includes(fighter)).true;
    expect(fighter.busy() instanceof Stowed).true;
  });

  it('should pick up no more aircraft than a Carrier can hold', async (): Promise<void> => {
    const { create, sail } = await setUp(),
      carrier = create(Carrier, 1),
      fighters = Array.from({ length: 9 }, () => create(Fighter, 2));

    sail(carrier, 2);

    expect(carrier.cargo().length).eq(carrier.capacity().value());
    expect(carrier.cargo().length < fighters.length).true;
  });

  it("should not pick up another player's aircraft, or a land unit", async (): Promise<void> => {
    const { create, enemy, sail } = await setUp(),
      carrier = create(Carrier, 1),
      trireme = create(Trireme, 1),
      fighter = create(Fighter, 2, enemy),
      warrior = create(Warrior, 2);

    sail(carrier, 2);
    sail(trireme, 2);

    expect(carrier.cargo().includes(fighter)).false;
    expect(carrier.cargo().includes(warrior)).false;
    // A Trireme only picks up land units that are sleeping in a city.
    expect(trireme.cargo().includes(warrior)).false;
  });

  it('should take aircraft it picked up along with it', async (): Promise<void> => {
    const { create, sail } = await setUp(),
      carrier = create(Carrier, 1),
      fighter = create(Fighter, 2);

    sail(carrier, 2);
    sail(carrier, 3);

    expect(fighter.tile() === carrier.tile()).true;
    expect(carrier.cargo().includes(fighter)).true;
  });

  it('should pick up the units sleeping in a city it sails into', async (): Promise<void> => {
    const { addCity, create, enemy, sail, unitRegistry } = await setUp(),
      trireme = create(Trireme, 1),
      sleeper = create(Warrior, 2),
      awake = create(Warrior, 2),
      enemyUnit = create(Warrior, 2, enemy);

    addCity(2);

    [sleeper, enemyUnit].forEach((unit: Unit): void =>
      unit.setBusy(sleeping(unit, unitRegistry))
    );

    sail(trireme, 2);

    expect(trireme.cargo().includes(sleeper)).true;
    expect(sleeper.busy() instanceof Stowed).true;
    expect(trireme.cargo().includes(awake)).false;
    expect(trireme.cargo().includes(enemyUnit)).false;

    sail(trireme, 3);

    expect(sleeper.tile() === trireme.tile()).true;
    expect(awake.tile() === trireme.tile()).false;
  });

  it('should take the units sleeping in a city it leaves, put to sleep after it came in (civ-clone/web-renderer#1937)', async (): Promise<void> => {
    const { addCity, create, enemy, sail, transportRegistry, unitRegistry } =
        await setUp(),
      trireme = create(Trireme, 2),
      sleeper = create(Warrior, 2),
      awake = create(Warrior, 2),
      enemyUnit = create(Warrior, 2, enemy),
      city = addCity(2);

    // Put to sleep with the Trireme already in port, so `collect-sleeping` never saw them.
    [sleeper, enemyUnit].forEach((unit: Unit): void =>
      unit.setBusy(sleeping(unit, unitRegistry))
    );

    sail(trireme, 3);

    expect(sleeper.tile() === trireme.tile()).true;
    expect(trireme.cargo().includes(sleeper)).true;
    expect(sleeper.busy() instanceof Stowed).true;

    [awake, enemyUnit].forEach((unit: Unit): void => {
      expect(unit.tile() === city.tile()).true;
      expect(transportRegistry.hasUnit(unit)).false;
    });
  });

  it('should put ashore the cargo given orders in port before taking on the units sleeping there', async (): Promise<void> => {
    const { addCity, create, sail, transportRegistry, unitRegistry } =
        await setUp(),
      trireme = create(Trireme, 2),
      garrison = [create(Warrior, 2), create(Warrior, 2)],
      sleepers = [create(Warrior, 2), create(Warrior, 2)],
      city = addCity(2);

    // A full ship brings in the garrison, woken there and fortified, and two others are put to sleep to sail.
    garrison.forEach((unit: Unit): void => {
      trireme.stow(unit, unit.tile());
      unit.setBusy(new Busy());
    });
    sleepers.forEach((unit: Unit): void =>
      unit.setBusy(sleeping(unit, unitRegistry))
    );

    sail(trireme, 3);

    sleepers.forEach((unit: Unit): void => {
      expect(unit.tile() === trireme.tile()).true;
      expect(trireme.cargo().includes(unit)).true;
    });
    garrison.forEach((unit: Unit): void => {
      expect(unit.tile() === city.tile()).true;
      expect(transportRegistry.hasUnit(unit)).false;
    });
  });

  it('should take no more sleeping units than it can carry when it leaves a city', async (): Promise<void> => {
    const { addCity, create, sail, unitRegistry } = await setUp(),
      trireme = create(Trireme, 2),
      sleepers = [1, 2, 3, 4].map(() => create(Warrior, 2)),
      city = addCity(2);

    sleepers.forEach((unit: Unit): void =>
      unit.setBusy(sleeping(unit, unitRegistry))
    );

    sail(trireme, 3);

    expect(trireme.cargo().length).eq(trireme.capacity().value());
    expect(
      sleepers.filter((unit: Unit): boolean => unit.tile() === city.tile())
        .length
    ).eq(sleepers.length - trireme.capacity().value());
  });

  it('should not pick up a sleeping aircraft a Trireme can not carry', async (): Promise<void> => {
    const { addCity, create, sail, unitRegistry } = await setUp(),
      trireme = create(Trireme, 1),
      fighter = create(Fighter, 2);

    addCity(2);
    fighter.setBusy(sleeping(fighter, unitRegistry));

    sail(trireme, 2);

    expect(trireme.cargo().includes(fighter)).false;
  });

  it('should leave behind a unit that walks off a ship in a city', async (): Promise<void> => {
    const { addCity, create, sail, transportRegistry, unitRegistry } =
        await setUp(Grassland),
      trireme = create(Trireme, 1),
      warrior = create(Warrior, 2);

    addCity(2);
    warrior.setBusy(sleeping(warrior, unitRegistry));

    sail(trireme, 2);

    expect(trireme.cargo().includes(warrior)).true;

    sail(warrior, 3);

    expect(transportRegistry.hasUnit(warrior)).false;
    expect(warrior.busy()).null;

    sail(trireme, 1);

    expect(warrior.tile() === trireme.tile()).false;
  });

  // civ-clone/web-renderer#553: a ship leaving port takes only the units sentried aboard it.
  it('should leave in port the cargo given other orders there, or none, and take the sentried', async (): Promise<void> => {
    const { addCity, create, sail, transportRegistry, unitRegistry } =
        await setUp(),
      transport = create(Transport, 2),
      fortified = create(Warrior, 2),
      idle = create(Warrior, 2),
      stowed = create(Warrior, 2),
      sleeper = create(Warrior, 2),
      city = addCity(2);

    [fortified, idle, stowed, sleeper].forEach((unit: Unit): void => {
      transport.stow(unit, unit.tile());

      unit.setBusy(new Stowed());
    });

    // Woken in port (as `Unload` does), then given orders there.
    fortified.setBusy(new Busy());
    idle.setBusy();
    sleeper.setBusy(sleeping(sleeper, unitRegistry));

    sail(transport, 3);

    [stowed, sleeper].forEach((unit: Unit): void => {
      expect(unit.tile() === transport.tile()).true;
      expect(transport.cargo().includes(unit)).true;
    });

    [fortified, idle].forEach((unit: Unit): void => {
      expect(unit.tile() === city.tile()).true;
      expect(transportRegistry.hasUnit(unit)).false;
    });

    expect(fortified.busy() instanceof Busy).true;
  });

  it('should take all of its cargo along at sea', async (): Promise<void> => {
    const { create, sail } = await setUp(),
      trireme = create(Trireme, 1),
      idle = create(Warrior, 1);

    trireme.stow(idle, idle.tile());

    sail(trireme, 2);

    expect(idle.tile() === trireme.tile()).true;
    expect(trireme.cargo().includes(idle)).true;
  });

  it('should take the aircraft aboard a Carrier out of port, awake or not', async (): Promise<void> => {
    const { addCity, create, sail } = await setUp(),
      carrier = create(Carrier, 2),
      fighter = create(Fighter, 2);

    addCity(2);
    carrier.stow(fighter, fighter.tile());
    // As the AI wakes the aircraft aboard its carriers each turn.
    fighter.setBusy();

    sail(carrier, 3);

    expect(fighter.tile() === carrier.tile()).true;
    expect(carrier.cargo().includes(fighter)).true;
  });
});
