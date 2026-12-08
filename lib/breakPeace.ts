import {
  SneakCaptureCity,
  SneakMove,
  SneakNuclearAttack,
  SneakPillage,
  SneakStealTechnology,
} from '../Actions';
import { Peace, Vendetta } from '@civ-clone/library-diplomacy/Declarations';
import Action from '@civ-clone/core-unit/Action';
import { InteractionRegistry } from '@civ-clone/core-diplomacy/InteractionRegistry';
import Never from '@civ-clone/core-diplomacy/Expiries/Never';
import Player from '@civ-clone/core-player/Player';
import { RuleRegistry } from '@civ-clone/core-rule/RuleRegistry';
import Unit from '@civ-clone/core-unit/Unit';
import {
  UnitRegistry,
  instance as unitRegistryInstance,
} from '@civ-clone/core-unit/UnitRegistry';
import { hasVendetta } from '@civ-clone/library-diplomacy/lib/holds';

/** Whether `action` has an enemy: a sneak attack or capture, or a Diplomat stealing or inciting at peace. */
export const hasEnemy = (action: Action): boolean =>
  typeof (action as unknown as { enemy?: unknown }).enemy === 'function';

// The actions that end a peace and leave no grudge behind.
const noGrudge: (new (...args: any[]) => Action)[] = [
  SneakCaptureCity,
  SneakMove,
  SneakPillage,
  SneakStealTechnology,
];

/**
 * Ends `unit`'s owner's peace with `action`'s enemy, as `moved`'s `break-peace-treaty` rule does once the action is
 *  done, and as a Diplomat's theft that finds nothing does too (v474.05 declares war before the search, civd
 *  `DIPLOMAT.C` `dip_menu`, civ-clone/web-renderer#972).
 */
export const breakPeace = (
  unit: Unit,
  action: Action,
  interactionRegistry: InteractionRegistry,
  ruleRegistry: RuleRegistry,
  unitRegistry: UnitRegistry = unitRegistryInstance
): void => {
  const enemy = (action as unknown as { enemy(): Player }).enemy(),
    peaceTreaties = interactionRegistry
      .getByPlayers(unit.player(), enemy)
      .filter(
        (interaction): interaction is Peace =>
          interaction instanceof Peace && interaction.active()
      );

  peaceTreaties.forEach((peaceTreaty) => peaceTreaty.expire(unit.player()));

  // The victim of an attack in peacetime holds a grudge (v474.05's Vendetta flag, OpenCivOne `Segment_29f3.cs`
  //  ~L886-894, `Overlay_22.cs` ~L517), as does the owner of a city incited to revolt (civd `DIPLOMAT.C:189`). Nothing
  //  else leaves one: walking onto or pillaging its land (`CheckPlayerTurn.cs` ~L673 and ~L1687, #287), taking an
  //  empty city (civd `CONTROL.C:871`) and stealing an advance (`DIPLOMAT.C:97`) only end the treaty
  //  (civ-clone/web-renderer#398).
  if (
    peaceTreaties.length > 0 &&
    !noGrudge.some((ActionType) => action instanceof ActionType) &&
    // A Nuclear unit sent at a square with none of the enemy's units on it attacks nobody (civd `CONTROL.C:826-833`
    //  calls `atom()` with no `accord`): whoever loses units to the blast holds the grudge (`civ1-diplomacy`).
    !(
      action instanceof SneakNuclearAttack &&
      !unitRegistry
        .getByTile(action.to())
        .some((target: Unit): boolean => target.player() === enemy)
    ) &&
    !hasVendetta(enemy, unit.player(), interactionRegistry)
  ) {
    interactionRegistry.register(
      new Vendetta(enemy, unit.player(), new Never(), ruleRegistry)
    );
  }
};

export default breakPeace;
