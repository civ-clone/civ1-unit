import Effect from '@civ-clone/core-rule/Effect';
import ShortStepChance from '@civ-clone/core-world-path/Rules/ShortStepChance';
import Unit from '@civ-clone/core-unit/Unit';
import { shortfallFactor } from './validateMove';

export const getRules: () => ShortStepChance[] = () => [
  new ShortStepChance(
    // How likely `validateMove` is to let a unit with `remaining` moves onto a
    // tile costing `cost`: `remaining / (cost × shortfallFactor)`, at most 1
    // (`succeedsShort`), for estimating a route's turns
    // (civ-clone/web-renderer#2290).
    'civ1-unit:unit/short-step-chance/shortfall',
    new Effect(
      (unit: Unit, remaining: number, movement: number, cost: number): number =>
        cost <= 0 ? 1 : Math.min(1, remaining / (cost * shortfallFactor))
    )
  ),
];

export default getRules;
