import { CityBuildRegistry } from '@civ-clone/core-city-build/CityBuildRegistry';
import { ClientRegistry } from '@civ-clone/core-client/ClientRegistry';
import {
  CITY_SQUARE_WORK_RULE,
  FIRST_BUILD_DEFENDER_RULE,
} from '../../RuleIds';
import { RuleRegistry } from '@civ-clone/core-rule/RuleRegistry';
import { UnitRegistry } from '@civ-clone/core-unit/UnitRegistry';
import { TileImprovementRegistry } from '@civ-clone/core-tile-improvement/TileImprovementRegistry';
import Created from '@civ-clone/core-city/Rules/Created';
import Unit from '@civ-clone/core-unit/Unit';
export declare const defenders: (typeof Unit)[];
export { CITY_SQUARE_WORK_RULE, FIRST_BUILD_DEFENDER_RULE };
export declare const getRules: (
  cityBuildRegistry?: CityBuildRegistry,
  clientRegistry?: ClientRegistry,
  unitRegistry?: UnitRegistry,
  ruleRegistry?: RuleRegistry,
  tileImprovementRegistry?: TileImprovementRegistry
) => Created[];
export default getRules;
