import City from '@civ-clone/core-city/City';
import { Bomber, Caravan, Sail, Warrior } from '../Units';
import { Grassland, Ocean } from '@civ-clone/civ1-world/Terrains';
import FillGenerator from '@civ-clone/simple-world-generator/tests/lib/FillGenerator';
import { Game } from '@civ-clone/core-game/Game';
import Impassable from '@civ-clone/core-world-path/Rules/Impassable';
import { Peace } from '@civ-clone/library-diplomacy/Declarations';
import Player from '@civ-clone/core-player/Player';
import { SneakMove } from '../Actions';
import Stowed from '@civ-clone/base-unit-action-embark/Busy/Stowed';
import Terrain from '@civ-clone/core-terrain/Terrain';
import Tile from '@civ-clone/core-world/Tile';
import { TileOwnerRegistry } from '@civ-clone/core-territory/TileOwner';
import Unit from '@civ-clone/core-unit/Unit';
import { Road } from '@civ-clone/civ1-world/TileImprovements';
import WorkedTile from '@civ-clone/core-city/WorkedTile';
import World from '@civ-clone/core-world/World';
import { createRng } from '@civ-clone/core-random/Rng';
import { expect } from 'chai';
import register from '../registerRules';

// What a treaty partner holds, in a game with borders (core-territory; the Culture add-on), is kept off by land and by
//  sea: a step onto it is the question a step onto their worked, improved tile is.
describe("a treaty partner's borders", (): void => {
  // Grassland in the four westernmost columns, the sea east of them.
  class MapGenerator extends FillGenerator {
    constructor() {
      super(10, 10, Grassland);
    }

    generate(): Promise<Terrain[]> {
      return Promise.resolve(
        new Array(100).fill(0).map((value, index): Terrain => {
          const [x] = this.indexToCoords(index);

          return x >= 4 ? new Ocean() : new Grassland();
        })
      );
    }
  }

  let owners: TileOwnerRegistry;

  beforeEach((): void => {
    owners = new TileOwnerRegistry();
  });

  afterEach((): void => {
    // The next test's game has nothing held.
    owners.entries().forEach((owner) => owners.unregister(owner));
  });

  // A Sail at sea with a Warrior and a Caravan aboard, the coast to its west, and a rival holding what `held` says.
  const setUp = async (held: 'coast' | 'sea', peace = true, inside = false) => {
      const game = new Game({ rng: createRng(1031) });

      register(game);

      const world = new World(new MapGenerator(), game.rules);

      await world.build();

      const player = new Player(game.rules),
        rival = new Player(game.rules),
        at = world.get(4, 4),
        coast = world.get(3, 4),
        sea = world.get(5, 4),
        city = new City(rival, world.get(1, 8), 'Far', game.rules),
        make = <T extends Unit>(UnitType: any): T => {
          const unit = new UnitType(
            null,
            player,
            at,
            game.rules,
            game.transports
          );

          unit.moves().set(unit.movement().value());

          return unit;
        },
        sail = make<Sail>(Sail),
        [warrior, caravan] = [Warrior, Caravan].map((UnitType) => {
          const unit = make<Unit>(UnitType);

          expect(sail.stow(unit)).to.equal(true);

          unit.setBusy(new Stowed());

          return unit;
        }),
        to = held === 'coast' ? coast : sea;

      game.cities.register(city);
      owners.claim(to, city);

      if (inside) {
        owners.claim(at, city);
      }

      if (peace) {
        game.interactions.register(new Peace(player, rival, game.rules));
      }

      return { at, caravan, game, make, sail, to, warrior };
    },
    offered = (unit: Unit, to: Tile): string[] =>
      unit.actions(to).map((action) => action.constructor.name),
    trespass = (unit: Unit, to: Tile): SneakMove =>
      unit
        .actions(to)
        .find((action) => action instanceof SneakMove) as unknown as SneakMove,
    atPeace = (game: Game): boolean =>
      game.interactions
        .entries()
        .some(
          (interaction) => interaction instanceof Peace && interaction.active()
        );

  it('should ask before a ship sails into them, and keep its route out', async (): Promise<void> => {
    const { at, game, sail, to } = await setUp('sea');

    expect(offered(sail, to)).to.deep.equal(['SneakMove', 'AbortMove']);
    expect(game.rules.process(Impassable, sail, to, at)).to.include(true);
  });

  it('should ask before a unit lands on them', async (): Promise<void> => {
    const { at, game, to, warrior } = await setUp('coast');

    expect(offered(warrior, to)).to.deep.equal(['SneakMove', 'AbortMove']);
    expect(game.rules.process(Impassable, warrior, to, at)).to.include(true);
  });

  it('should ask nothing at war or with no treaty, nor of a unit inside them already', async (): Promise<void> => {
    for (const [peace, inside] of [
      [false, false],
      [true, true],
    ]) {
      const sea = await setUp('sea', peace, inside),
        coast = await setUp('coast', peace, inside);

      expect(offered(sea.sail, sea.to)).to.include('Move');
      expect(offered(coast.warrior, coast.to)).to.include('Disembark');
    }
  });

  it('should leave aircraft and unarmed units free to enter', async (): Promise<void> => {
    const sea = await setUp('sea'),
      coast = await setUp('coast');

    expect(offered(sea.make(Bomber), sea.to)).to.include('Move');
    expect(offered(coast.caravan, coast.to)).to.include('Disembark');
  });

  it('should offer a unit aboard in port what it was offered before, and ask once about a held tile', async (): Promise<void> => {
    // The port is on the coast, the partner working its improved tile next to it, and holding it or not.
    for (const borders of [false, true]) {
      const { game, sail, to, warrior } = await setUp('coast'),
        world = to.map(),
        port = world.get(3, 5),
        beside = world.get(2, 5),
        [rivalCity] = game.cities.entries();

      game.cities.register(new City(sail.player(), port, 'Port', game.rules));
      game.workedTiles.register(new WorkedTile(beside, rivalCity));
      game.tileImprovements.register(new Road(beside, game.rules));

      if (borders) {
        owners.claim(beside, rivalCity);
      }

      [sail, warrior].forEach((unit) => unit.setTile(port));
      warrior.moves().set(1);

      expect(offered(warrior, beside)).to.deep.equal([
        'SneakMove',
        'AbortMove',
        // Without borders, a landing is as free as it was.
        ...(borders ? [] : ['Disembark']),
      ]);
    }
  });

  it('should take a ship in with its cargo, and break the treaty', async (): Promise<void> => {
    const { caravan, game, sail, to, warrior } = await setUp('sea');

    trespass(sail, to).perform();

    expect(sail.tile()).to.equal(to);
    expect(warrior.tile()).to.equal(to);
    expect(sail.cargo()).to.have.members([warrior, caravan]);
    expect(atPeace(game)).to.equal(false);
  });

  it('should land a unit off its ship, end its turn, and break the treaty', async (): Promise<void> => {
    const { game, sail, to, warrior } = await setUp('coast');

    // More than the step takes, so it's the landing that ends the turn.
    warrior.moves().set(3);
    trespass(warrior, to).perform();

    expect(warrior.tile()).to.equal(to);
    expect(warrior.moves().value()).to.equal(0);
    expect(warrior.busy()).to.equal(null);
    expect(sail.cargo()).not.to.include(warrior);
    expect(game.transports.hasUnit(warrior)).to.equal(false);
    expect(atPeace(game)).to.equal(false);
  });
});
