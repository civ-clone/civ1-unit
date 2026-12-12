import * as Items from '../Units';
import buildItems from '../buildOrder';
import { expect } from 'chai';

describe('buildOrder', (): void => {
  it("lists every unit once, in the original game's order", (): void => {
    expect(buildItems.map((Item) => Item.name)).to.deep.equal([
      'Settlers',
      'Warrior',
      'Spearman',
      'Swordman',
      'Musketman',
      'Rifleman',
      'Horseman',
      'Knight',
      'Catapult',
      'Cannon',
      'Chariot',
      'Tank',
      'MechanizedInfantry',
      'Artillery',
      'Fighter',
      'Bomber',
      'Trireme',
      'Sail',
      'Frigate',
      'Ironclad',
      'Cruiser',
      'Battleship',
      'Submarine',
      'Carrier',
      'Transport',
      'Nuclear',
      'Diplomat',
      'Caravan',
    ]);
    expect(new Set(buildItems).size).to.equal(buildItems.length);
    expect(
      Object.values(Items).filter((Item) => !buildItems.includes(Item as never))
    ).to.deep.equal([]);
  });
});
