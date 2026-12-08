import Action from '@civ-clone/core-unit/Action';
import { InteractionRegistry } from '@civ-clone/core-diplomacy/InteractionRegistry';
import { RuleRegistry } from '@civ-clone/core-rule/RuleRegistry';
import Unit from '@civ-clone/core-unit/Unit';
import { UnitRegistry } from '@civ-clone/core-unit/UnitRegistry';
/** Whether `action` has an enemy: a sneak attack or capture, or a Diplomat stealing or inciting at peace. */
export declare const hasEnemy: (action: Action) => boolean;
/**
 * Ends `unit`'s owner's peace with `action`'s enemy, as `moved`'s `break-peace-treaty` rule does once the action is
 *  done, and as a Diplomat's theft that finds nothing does too (v474.05 declares war before the search, civd
 *  `DIPLOMAT.C` `dip_menu`, civ-clone/web-renderer#972).
 */
export declare const breakPeace: (
  unit: Unit,
  action: Action,
  interactionRegistry: InteractionRegistry,
  ruleRegistry: RuleRegistry,
  unitRegistry?: UnitRegistry
) => void;
export default breakPeace;
