import { ClientRegistry } from '@civ-clone/core-client/ClientRegistry';
import { StrategyNoteRegistry } from '@civ-clone/core-strategy/StrategyNoteRegistry';
import FreeRailroadMove from '../FreeRailroadMove';
/**
 * v474.05 moves for nothing along a railroad only the human's units moved by hand (`CONTROL.C`, the move:
 * `civ == civnow && U.goto_x == -1`, civ-clone/web-renderer#1134). A unit is following an order of its own while it
 * has the path of a GoTo or of a road or railroad order (`road-to`, `railroad-to`) noted. Its own rule, so a rule set
 * can supersede it to give everyone free railroads.
 */
export declare const getRules: (
  clientRegistry?: ClientRegistry,
  strategyNoteRegistry?: StrategyNoteRegistry
) => FreeRailroadMove[];
export default getRules;
