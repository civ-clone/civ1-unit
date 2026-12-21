import FillGenerator from '@civ-clone/simple-world-generator/tests/lib/FillGenerator';
import { Grassland } from '@civ-clone/civ1-world/Terrains';
import Player from '@civ-clone/core-player/Player';
import RuleRegistry from '@civ-clone/core-rule/RuleRegistry';
import ShortStepChance from '@civ-clone/core-world-path/Rules/ShortStepChance';
import ValidateMove from '@civ-clone/core-unit/Rules/ValidateMove';
import { Warrior } from '../Units';
import World from '@civ-clone/core-world/World';
import { expect } from 'chai';
import shortStepChance from '../Rules/Unit/shortStepChance';
import validateMove from '../Rules/Unit/validateMove';

// civ-clone/web-renderer#2290: how likely a unit short of a step's moves is to get there, for estimating a route.
describe('unit:shortStepChance', async (): Promise<void> => {
  const world = new World(new FillGenerator(5, 5, Grassland)),
    player = new Player();

  await world.build();

  const chance = (remaining: number, cost: number): number[] => {
    const ruleRegistry = new RuleRegistry();

    ruleRegistry.register(...shortStepChance());

    return ruleRegistry.process(
      ShortStepChance,
      new Warrior(null, player, world.get(0, 0), ruleRegistry),
      remaining,
      1,
      cost
    );
  };

  it('should be certain with at least half the cost left', (): void => {
    expect(chance(1, 2)).to.deep.equal([1]);
    expect(chance(1.5, 3)).to.deep.equal([1]);
  });

  it('should agree with how often validateMove lets the move happen', (): void => {
    // Every draw `validateMove` could make, evenly spaced: the share of them that let the unit in.
    const draws = 900;

    [
      [1, 3],
      [1 / 3, 3],
      [2 / 3, 2],
      [1 / 3, 1],
    ].forEach(([remaining, cost]) => {
      let draw = 0,
        successes = 0;

      const ruleRegistry = new RuleRegistry();

      ruleRegistry.register(
        ...validateMove((): number => (draw + 0.5) / draws)
      );

      const unit = new Warrior(null, player, world.get(0, 0), ruleRegistry);

      for (; draw < draws; draw++) {
        unit.moves().set(remaining);

        const [valid] = ruleRegistry.process(ValidateMove, unit, cost);

        if (valid) {
          successes++;
        }
      }

      const [likely] = chance(remaining, cost);

      expect(likely).to.be.closeTo(successes / draws, 0.01);
    });
  });
});
