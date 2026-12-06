import { RuleRegistry } from '@civ-clone/core-rule/RuleRegistry';
import Action from '@civ-clone/core-unit/Action';
import Unit from '@civ-clone/core-unit/Unit';
/**
 * Whether no `FreeRailroadMove` rule refuses `unit` free movement for `action` along a railroad
 * (civ-clone/web-renderer#1134). Asked by every railroad's `MovementCost` rule, civ1-enhanced's too.
 */
export declare const freeRailroadMove: (
  unit: Unit,
  action: Action,
  ruleRegistry?: RuleRegistry
) => boolean;
export default freeRailroadMove;
