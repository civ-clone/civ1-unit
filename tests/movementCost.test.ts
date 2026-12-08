import { Railroad, Road } from '@civ-clone/civ1-world/TileImprovements';
import FillGenerator from '@civ-clone/simple-world-generator/tests/lib/FillGenerator';
import { Grassland } from '@civ-clone/civ1-world/Terrains';
import { Move } from '../Actions';
import Player from '@civ-clone/core-player/Player';
import RuleRegistry from '@civ-clone/core-rule/RuleRegistry';
import Tile from '@civ-clone/core-world/Tile';
import TileImprovementRegistry from '@civ-clone/core-tile-improvement/TileImprovementRegistry';
import { Warrior } from '../Units';
import World from '@civ-clone/core-world/World';
import { expect } from 'chai';
import moved from '../Rules/Unit/moved';
import movementCost from '../Rules/Unit/movementCost';
import validateMove from '../Rules/Unit/validateMove';
import traits from '../Rules/Unit/traits';
import AIClient from '@civ-clone/core-ai-client/AIClient';
import Client from '@civ-clone/core-client/Client';
import ClientRegistry from '@civ-clone/core-client/ClientRegistry';
import FreeRailroadMove from '../Rules/FreeRailroadMove';
import { RAILROAD_BY_HAND_RULE } from '../RuleIds';
import StrategyNote from '@civ-clone/core-strategy/StrategyNote';
import StrategyNoteRegistry from '@civ-clone/core-strategy/StrategyNoteRegistry';
import Unit from '@civ-clone/core-unit/Unit';
import { generateKey as automateKey } from '@civ-clone/base-unit-action-automate/Automate';
import { generateKey as exploreKey } from '@civ-clone/base-unit-action-explore/Explore';
import { generateKey as buildRouteKey } from '@civ-clone/base-unit-action-build-route/BuildRoute';
import BasePathFinder from '@civ-clone/simple-world-path/BasePathFinder';
import CityRegistry from '@civ-clone/core-city/CityRegistry';
import UnitRegistry from '@civ-clone/core-unit/UnitRegistry';
import RouteStep from '@civ-clone/simple-world-path/RouteStep';
import freeRailroadMove from '../Rules/Unit/freeRailroadMove';
import { generateKey as goToKey } from '@civ-clone/base-unit-action-goto/GoTo';

describe('unit:movementCost', (): void => {
  const ruleRegistry = new RuleRegistry(),
    tileImprovementRegistry = new TileImprovementRegistry(),
    player = new Player(ruleRegistry);

  ruleRegistry.register(
    // The Civ1 unit traits, which the rules below ask units about.
    ...traits(),
    // Its own rules, which give no `FreeRailroadMove` rule: every railroad move is free.
    ...movementCost(tileImprovementRegistry, undefined, ruleRegistry),
    ...moved(),
    ...validateMove()
  );

  it('should cost 0.33 per movement when travelling on roads', async (): Promise<void> => {
    const world = new World(new FillGenerator(5, 5, Grassland), ruleRegistry);

    await world.build();

    world
      .entries()
      .forEach((tile: Tile) =>
        tileImprovementRegistry.register(new Road(tile, ruleRegistry))
      );

    const unit = new Warrior(null, player, world.get(0, 0), ruleRegistry);

    unit.moves().set(1);

    const move1 = new Move(unit.tile(), world.get(1, 1), unit, ruleRegistry);

    expect(move1.perform()).to.true;

    expect(unit.moves().value()).to.approximately(1 - 1 / 3, 0.0001);

    const move2 = new Move(unit.tile(), world.get(2, 2), unit, ruleRegistry);

    expect(move2.perform()).to.true;

    expect(unit.moves().value()).to.approximately(1 - 2 / 3, 0.0001);
  });

  it('should cost nothing when travelling on railroads', async (): Promise<void> => {
    const world = new World(new FillGenerator(5, 5, Grassland), ruleRegistry);

    await world.build();

    world.entries().forEach((tile: Tile) =>
      // A Railroad is built on a Road, as it is in a game.
      tileImprovementRegistry.register(
        new Road(tile, ruleRegistry),
        new Railroad(tile, ruleRegistry)
      )
    );

    const unit = new Warrior(null, player, world.get(0, 0), ruleRegistry);

    unit.moves().set(1);

    const move1 = new Move(unit.tile(), world.get(1, 1), unit, ruleRegistry);

    expect(move1.perform()).to.true;

    expect(unit.moves().value()).to.equal(1);

    const move2 = new Move(unit.tile(), world.get(2, 2), unit, ruleRegistry);

    expect(move2.perform()).to.true;

    expect(unit.moves().value()).to.equal(1);
  });

  // v474.05's railroad (`CONTROL.C`, the move, civ-clone/web-renderer#1029): free from a square with a Railroad to one
  //  with a Road, so a train runs on into a city, which has no Railroad of its own, and off the end of the line.
  (
    [
      ['from a Railroad to a Road', [Road, Railroad], [Road], 0],
      ['from a Railroad to a Railroad', [Road, Railroad], [Road, Railroad], 0],
      ['from a Road to a Railroad', [Road], [Road, Railroad], 1 / 3],
      ['from a Road to a Road', [Road], [Road], 1 / 3],
      ['from a Railroad to nothing', [Road, Railroad], [], 1],
      // A Railroad is built on a Road, but a save or a rule set might part them: v474.05 needs a Road on both squares
      //  for a road or railroad move, so this is the terrain's cost.
      ['from a Railroad with no Road to a Road', [Railroad], [Road], 1],
    ] as [string, (typeof Road)[], (typeof Road)[], number][]
  ).forEach(([description, from, to, cost]): void =>
    it(`should cost ${cost.toFixed(
      2
    )} ${description}`, async (): Promise<void> => {
      const world = new World(new FillGenerator(5, 5, Grassland), ruleRegistry);

      await world.build();

      from.forEach((Improvement: typeof Road): void =>
        tileImprovementRegistry.register(
          new Improvement(world.get(1, 1), ruleRegistry)
        )
      );
      to.forEach((Improvement: typeof Road): void =>
        tileImprovementRegistry.register(
          new Improvement(world.get(2, 1), ruleRegistry)
        )
      );

      const unit = new Warrior(null, player, world.get(1, 1), ruleRegistry);

      expect(
        new Move(
          unit.tile(),
          world.get(2, 1),
          unit,
          ruleRegistry
        ).movementCost()
      ).to.approximately(cost, 0.0001);
    })
  );
});

// civ-clone/web-renderer#1134: v474.05 moves for nothing along a railroad only the human's units moved by hand
//  (`CONTROL.C`, the move: `civ == civnow && U.goto_x == -1`). Anyone else pays a road move.
describe('unit:movementCost railroad by hand', (): void => {
  const ruleRegistry = new RuleRegistry(),
    tileImprovementRegistry = new TileImprovementRegistry(),
    clientRegistry = new ClientRegistry(),
    strategyNoteRegistry = new StrategyNoteRegistry(),
    human = new Player(ruleRegistry),
    computer = new Player(ruleRegistry),
    nobody = new Player(ruleRegistry);

  ruleRegistry.register(
    ...traits(),
    ...movementCost(tileImprovementRegistry, undefined, ruleRegistry),
    ...freeRailroadMove(clientRegistry, strategyNoteRegistry)
  );

  clientRegistry.register(new Client(human), new AIClient(computer));

  // The cost of `player`'s Warrior stepping from (1, 1) to (2, 1), both with a railroad, with an order noted under
  //  `key` whose path goes next to (2, 1), or to (1, 2) when `stale` (the note of an order already called off).
  const cost = async (
    player: Player,
    key: ((unit: Unit) => string) | null = null,
    stale = false,
    // The move asked about: one being made, or a path finder's step of a route it is searching for.
    Step: typeof Move | typeof RouteStep = Move
  ): Promise<number> => {
    const world = new World(new FillGenerator(5, 5, Grassland), ruleRegistry);

    await world.build();

    [world.get(1, 1), world.get(2, 1)].forEach((tile: Tile): void =>
      tileImprovementRegistry.register(
        new Road(tile, ruleRegistry),
        new Railroad(tile, ruleRegistry)
      )
    );

    const unit = new Warrior(null, player, world.get(1, 1), ruleRegistry);

    if (key !== null) {
      const path = [stale ? world.get(1, 2) : world.get(2, 1), world.get(3, 1)];

      strategyNoteRegistry.register(
        new StrategyNote(key(unit), key === goToKey ? path : { path })
      );
    }

    return new Step(
      unit.tile(),
      world.get(2, 1),
      unit,
      ruleRegistry
    ).movementCost();
  };

  // civ-clone/web-renderer#1627: a route is searched for before its order is noted, and is only ever followed under
  //  one, so its steps cost what they will when moved.
  it("should cost a road move for a step of a route being searched for, the human's too", async (): Promise<void> => {
    expect(await cost(human, null, false, RouteStep)).to.approximately(
      1 / 3,
      0.0001
    );
    expect(await cost(computer, null, false, RouteStep)).to.approximately(
      1 / 3,
      0.0001
    );
  });

  it("should have the path finder cost the human's route at a road move a railroad step", async (): Promise<void> => {
    const world = new World(new FillGenerator(5, 5, Grassland), ruleRegistry);

    await world.build();

    [world.get(1, 1), world.get(2, 1), world.get(3, 1)].forEach(
      (tile: Tile): void =>
        tileImprovementRegistry.register(
          new Road(tile, ruleRegistry),
          new Railroad(tile, ruleRegistry)
        )
    );

    const unit = new Warrior(null, human, world.get(1, 1), ruleRegistry);

    expect(
      new BasePathFinder(
        unit,
        world.get(1, 1),
        world.get(3, 1),
        ruleRegistry,
        new CityRegistry(),
        new UnitRegistry()
      )
        .generate()
        .movementCost()
    ).to.approximately(2 / 3, 0.0001);
  });

  it("should cost nothing for the human's unit moved by hand", async (): Promise<void> => {
    expect(await cost(human)).to.equal(0);
  });

  it("should cost a road move for a computer player's unit, or one no one plays", async (): Promise<void> => {
    expect(await cost(computer)).to.approximately(1 / 3, 0.0001);
    expect(await cost(nobody)).to.approximately(1 / 3, 0.0001);
  });

  it("should cost a road move for the human's unit on a GoTo or a road or railroad order", async (): Promise<void> => {
    expect(await cost(human, goToKey)).to.approximately(1 / 3, 0.0001);
    expect(await cost(human, buildRouteKey)).to.approximately(1 / 3, 0.0001);
  });

  // Orders v474.05 doesn't have: a unit left to itself is no more moved by hand, and its route is costed as a route.
  it("should cost a road move for the human's unit left to explore or to work the land", async (): Promise<void> => {
    expect(await cost(human, exploreKey)).to.approximately(1 / 3, 0.0001);
    expect(await cost(human, automateKey)).to.approximately(1 / 3, 0.0001);
  });

  it('should cost nothing for a step by hand away from an order called off', async (): Promise<void> => {
    expect(await cost(human, goToKey, true)).to.equal(0);
    expect(await cost(human, buildRouteKey, true)).to.equal(0);
  });

  it('should have the rule its id says', (): void => {
    expect(ruleRegistry.get(FreeRailroadMove).map((rule) => rule.id())).to.eql([
      RAILROAD_BY_HAND_RULE,
    ]);
  });
});
