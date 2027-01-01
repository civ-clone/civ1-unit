import { Land } from '../Types';
import { Road } from '@civ-clone/civ1-world/TileImprovements';
import InteractionRegistry from '@civ-clone/core-diplomacy/InteractionRegistry';
import Peace from '@civ-clone/base-diplomacy-declaration-peace/Peace';
import Player from '@civ-clone/core-player/Player';
import Tile from '@civ-clone/core-world/Tile';
import TileImprovementRegistry from '@civ-clone/core-tile-improvement/TileImprovementRegistry';
import Unit from '@civ-clone/core-unit/Unit';
import WorkedTileRegistry from '@civ-clone/core-city/WorkedTileRegistry';
import { expect } from 'chai';
import treatyPartner from '../lib/treatyPartner';

// Whose land a square is, for the treaty checks (#287): the old model, a worked and improved square, and in a game with
//  borders, any square a player holds (civ-clone/web-renderer#1972).
describe('treatyPartner', (): void => {
  const me = { name: 'me' } as unknown as Player,
    them = { name: 'them' } as unknown as Player,
    worker = { name: 'worker' } as unknown as Player,
    soldier = Object.assign(Object.create(Land.prototype), {
      hasTrait: (): boolean => false,
      player: () => me,
    }) as Unit,
    held = {} as Tile,
    free = {} as Tile,
    partnerOf = (
      tile: Tile,
      {
        holder = null as Player | null,
        improved = false,
        worked = true,
        atPeace = true,
      } = {}
    ): Player | null => {
      const declared = () =>
        atPeace
          ? [
              Object.assign(Object.create(Peace.prototype), {
                active: (): boolean => true,
              }),
            ]
          : [];

      return treatyPartner(
        soldier,
        tile,
        {
          getByPlayers: declared,
          getDeclarationsByPlayers: declared,
        } as unknown as InteractionRegistry,
        {
          getByTile: () => (improved ? [Object.create(Road.prototype)] : []),
        } as unknown as TileImprovementRegistry,
        {
          getByTile: () =>
            worked ? { city: () => ({ player: () => worker }) } : null,
        } as unknown as WorkedTileRegistry,
        (tile: Tile): Player | null => (tile === held ? holder : null)
      );
    };

  it("is the worker's, where the square is worked and improved and nobody holds it, as before", (): void => {
    expect(partnerOf(free, { improved: true })).to.equal(worker);
    expect(partnerOf(free)).to.equal(null);
    expect(partnerOf(free, { improved: true, worked: false })).to.equal(null);
    expect(partnerOf(free, { improved: true, atPeace: false })).to.equal(null);
  });

  it("is the holder's, improved, worked or not, where a player holds the square", (): void => {
    expect(partnerOf(held, { holder: them, worked: false })).to.equal(them);
    expect(partnerOf(held, { holder: them })).to.equal(them);
    expect(partnerOf(held, { holder: them, atPeace: false })).to.equal(null);
    expect(partnerOf(held, { holder: me, improved: true })).to.equal(null);
  });
});
