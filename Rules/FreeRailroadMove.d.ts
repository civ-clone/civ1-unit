import Action from '@civ-clone/core-unit/Action';
import Rule from '@civ-clone/core-rule/Rule';
import Unit from '@civ-clone/core-unit/Unit';
/**
 * Whether `unit`'s move (`action`) along a railroad is free, where the railroad's `MovementCost` rule otherwise makes
 * it so (civ-clone/web-renderer#1134). Any rule that answers `false` makes it cost a road move, and a rule answering
 * `true` can't undo that: a rule set gives free movement to whom another refuses it by superseding the refusal. With no
 * rules, every move along a railroad is free.
 */
export declare class FreeRailroadMove extends Rule<[Unit, Action], boolean> {}
export default FreeRailroadMove;
