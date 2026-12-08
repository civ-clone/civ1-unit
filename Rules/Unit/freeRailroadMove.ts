import {
  ClientRegistry,
  instance as clientRegistryInstance,
} from '@civ-clone/core-client/ClientRegistry';
import {
  StrategyNoteRegistry,
  instance as strategyNoteRegistryInstance,
} from '@civ-clone/core-strategy/StrategyNoteRegistry';
import Action from '@civ-clone/core-unit/Action';
import Effect from '@civ-clone/core-rule/Effect';
import FreeRailroadMove from '../FreeRailroadMove';
import { RAILROAD_BY_HAND_RULE } from '../../RuleIds';
import RouteStep from '@civ-clone/simple-world-path/RouteStep';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
import { generateKey as buildRouteKey } from '@civ-clone/base-unit-action-build-route/BuildRoute';
import { generateKey as goToKey } from '@civ-clone/base-unit-action-goto/GoTo';
import isHuman from '@civ-clone/civ1-difficulty/isHuman';

/**
 * v474.05 moves for nothing along a railroad only the human's units moved by hand (`CONTROL.C`, the move:
 * `civ == civnow && U.goto_x == -1`, civ-clone/web-renderer#1134). A step follows an order when it goes to the next
 * square of the path a GoTo or a road or railroad order (`road-to`, `railroad-to`) has noted: a note can outlive an
 * order called off, and a step elsewhere is by hand. A step of a route being searched for (the path finder's
 * `RouteStep`) is never by hand either: a route is only followed under an order, so it is costed as it will be moved
 * (civ-clone/web-renderer#1627). Its own rule, so a rule set can supersede it to give everyone free railroads.
 */
export const getRules = (
  clientRegistry: ClientRegistry = clientRegistryInstance,
  strategyNoteRegistry: StrategyNoteRegistry = strategyNoteRegistryInstance
): FreeRailroadMove[] => [
  new FreeRailroadMove(
    RAILROAD_BY_HAND_RULE,
    new Effect((unit: Unit, action: Action): boolean => {
      const goTo = strategyNoteRegistry
          .getByKey<Tile[]>(goToKey(unit))
          ?.value(),
        route = strategyNoteRegistry
          .getByKey<{ path: Tile[] }>(buildRouteKey(unit))
          ?.value()?.path;

      return (
        isHuman(unit.player(), clientRegistry) &&
        !(action instanceof RouteStep) &&
        ![goTo, route].some(
          (path: Tile[] | undefined): boolean => path?.[0] === action.to()
        )
      );
    })
  ),
];

export default getRules;
