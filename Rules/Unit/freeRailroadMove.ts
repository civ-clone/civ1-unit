import {
  ClientRegistry,
  instance as clientRegistryInstance,
} from '@civ-clone/core-client/ClientRegistry';
import {
  StrategyNoteRegistry,
  instance as strategyNoteRegistryInstance,
} from '@civ-clone/core-strategy/StrategyNoteRegistry';
import Effect from '@civ-clone/core-rule/Effect';
import FreeRailroadMove from '../FreeRailroadMove';
import { RAILROAD_BY_HAND_RULE } from '../../RuleIds';
import Unit from '@civ-clone/core-unit/Unit';
import { generateKey as buildRouteKey } from '@civ-clone/base-unit-action-build-route/BuildRoute';
import { generateKey as goToKey } from '@civ-clone/base-unit-action-goto/GoTo';
import isHuman from '@civ-clone/civ1-difficulty/isHuman';

/**
 * v474.05 moves for nothing along a railroad only the human's units moved by hand (`CONTROL.C`, the move:
 * `civ == civnow && U.goto_x == -1`, civ-clone/web-renderer#1134). A unit is following an order of its own while it
 * has the path of a GoTo or of a road or railroad order (`road-to`, `railroad-to`) noted. Its own rule, so a rule set
 * can supersede it to give everyone free railroads.
 */
export const getRules = (
  clientRegistry: ClientRegistry = clientRegistryInstance,
  strategyNoteRegistry: StrategyNoteRegistry = strategyNoteRegistryInstance
): FreeRailroadMove[] => [
  new FreeRailroadMove(
    RAILROAD_BY_HAND_RULE,
    new Effect(
      (unit: Unit): boolean =>
        isHuman(unit.player(), clientRegistry) &&
        strategyNoteRegistry.getByKey(goToKey(unit)) === undefined &&
        strategyNoteRegistry.getByKey(buildRouteKey(unit)) === undefined
    )
  ),
];

export default getRules;
