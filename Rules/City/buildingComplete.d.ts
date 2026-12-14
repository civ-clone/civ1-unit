import { CityGrowthRegistry } from '@civ-clone/core-city-growth/CityGrowthRegistry';
import { CityRegistry } from '@civ-clone/core-city/CityRegistry';
import { ClientRegistry } from '@civ-clone/core-client/ClientRegistry';
import { Engine } from '@civ-clone/core-engine/Engine';
import { Caravan } from '../../Units';
import { RuleRegistry } from '@civ-clone/core-rule/RuleRegistry';
import { UnitImprovementRegistry } from '@civ-clone/core-unit-improvement/UnitImprovementRegistry';
import BuildingComplete from '@civ-clone/core-city-build/Rules/BulidingComplete';
/**
 * The units a player who keeps building military units is still asked about (civ-clone/web-renderer#690).
 *
 * @deprecated No rule reads it: a person's city now repeats any unit, these as well (`REPEAT_UNIT_RULE`,
 *  civ-clone/web-renderer#1813). Kept for one release.
 */
export declare const notRepeated: (typeof Caravan)[];
export declare const getRules: (
  cityGrowthRegistry?: CityGrowthRegistry,
  clientRegistry?: ClientRegistry,
  cityRegistry?: CityRegistry,
  unitImprovementRegistry?: UnitImprovementRegistry,
  engine?: Engine,
  ruleRegistry?: RuleRegistry
) => BuildingComplete[];
export default getRules;
