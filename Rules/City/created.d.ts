import { BuildPreferencesRegistry } from '@civ-clone/core-city-build/BuildPreferencesRegistry';
import { CityBuildRegistry } from '@civ-clone/core-city-build/CityBuildRegistry';
import { RuleRegistry } from '@civ-clone/core-rule/RuleRegistry';
import { UnitRegistry } from '@civ-clone/core-unit/UnitRegistry';
import { TileImprovementRegistry } from '@civ-clone/core-tile-improvement/TileImprovementRegistry';
import Created from '@civ-clone/core-city/Rules/Created';
import { CITY_SQUARE_WORK_RULE } from '../../RuleIds';
import Unit from '@civ-clone/core-unit/Unit';
export declare const defenders: (typeof Unit)[];
export { CITY_SQUARE_WORK_RULE };
export declare const getRules: (
  cityBuildRegistry?: CityBuildRegistry,
  buildPreferencesRegistry?: BuildPreferencesRegistry,
  unitRegistry?: UnitRegistry,
  ruleRegistry?: RuleRegistry,
  tileImprovementRegistry?: TileImprovementRegistry
) => Created[];
export default getRules;
