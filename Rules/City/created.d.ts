import { BuildPreferencesRegistry } from '@civ-clone/core-city-build/BuildPreferencesRegistry';
import { CityBuildRegistry } from '@civ-clone/core-city-build/CityBuildRegistry';
import { RuleRegistry } from '@civ-clone/core-rule/RuleRegistry';
import { UnitRegistry } from '@civ-clone/core-unit/UnitRegistry';
import Created from '@civ-clone/core-city/Rules/Created';
import Unit from '@civ-clone/core-unit/Unit';
export declare const defenders: (typeof Unit)[];
export declare const CITY_SQUARE_WORK_RULE =
  'civ1-unit:city/created/city-square-work';
export declare const getRules: (
  cityBuildRegistry?: CityBuildRegistry,
  buildPreferencesRegistry?: BuildPreferencesRegistry,
  unitRegistry?: UnitRegistry,
  ruleRegistry?: RuleRegistry
) => Created[];
export default getRules;
