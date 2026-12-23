import { InteractionRegistry } from '@civ-clone/core-diplomacy/InteractionRegistry';
import { TileImprovementRegistry } from '@civ-clone/core-tile-improvement/TileImprovementRegistry';
import { WorkedTileRegistry } from '@civ-clone/core-city/WorkedTileRegistry';
import { RuleRegistry } from '@civ-clone/core-rule/RuleRegistry';
import Impassable from '@civ-clone/core-world-path/Rules/Impassable';
export declare const getRules: (
  interactionRegistry?: InteractionRegistry,
  tileImprovementRegistry?: TileImprovementRegistry,
  workedTileRegistry?: WorkedTileRegistry,
  ruleRegistry?: RuleRegistry
) => Impassable[];
export default getRules;
