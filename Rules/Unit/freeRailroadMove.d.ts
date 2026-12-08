import { ClientRegistry } from '@civ-clone/core-client/ClientRegistry';
import { StrategyNoteRegistry } from '@civ-clone/core-strategy/StrategyNoteRegistry';
import FreeRailroadMove from '../FreeRailroadMove';
/**
 * v474.05 moves for nothing along a railroad only the human's units moved by hand (`CONTROL.C`, the move:
 * `civ == civnow && U.goto_x == -1`, civ-clone/web-renderer#1134). A step follows an order when it goes to the next
 * square of the path a GoTo or a road or railroad order (`road-to`, `railroad-to`) has noted: a note can outlive an
 * order called off, and a step elsewhere is by hand. A step of a route being searched for (the path finder's
 * `RouteStep`) is never by hand either, so it is costed as it will be moved (civ-clone/web-renderer#1627): a route is
 * followed under one of those orders, or by a unit left to explore or to work the land by itself, which v474.05 has no
 * order for and which is no more moved by hand, so a unit with either of those orders noted pays too. Its own rule, so a rule set can supersede it to give everyone free railroads.
 */
export declare const getRules: (
  clientRegistry?: ClientRegistry,
  strategyNoteRegistry?: StrategyNoteRegistry
) => FreeRailroadMove[];
export default getRules;
