import { ClientRegistry } from '@civ-clone/core-client/ClientRegistry';
import { GameDifficultyRegistry } from '@civ-clone/core-difficulty/GameDifficultyRegistry';
import BattleStrength from '@civ-clone/base-unit-action-attack/Rules/BattleStrength';
import Unit from '@civ-clone/core-unit/Unit';
/** The highest level, Warlord, at which a computer player's attacks on the human are halved. */
export declare const HALVED_ATTACKS_UP_TO = 1;
/** The highest level, Chieftain, at which the human's attacks are doubled. */
export declare const DOUBLED_ATTACKS_UP_TO = 0;
/**
 * What an attack is multiplied by in battle at this level, each named after what gives it (civ-clone/web-renderer
 *  #174). As v474.05's `battle()` (civd `BATTLE.C`), for any attacker but the barbarians:
 *
 *  ```c
 *  if (attacker_civ != 0) {
 *      if (cur_tier <= 1 && defender_civ == civnow)
 *          attack_power_i /= 2;
 *      if (cur_tier == 0 && attacker_civ == civnow)
 *          attack_power_i *= 2;
 *  }
 *  ```
 *
 * The human is civd's `civnow`. With more than one person playing, each multiplier applies on its own terms, so one
 *  human attacking another on Chieftain fights at ½ × 2.
 */
export declare const attackMultipliers: (
  attacker: Unit,
  defender: Unit,
  level: number,
  clientRegistry: ClientRegistry
) => [string, number][];
/**
 * The level's handicaps are part of the battle, not of what its computer players expect of one: v474.05 returns its
 *  estimate before applying them, so they are `BattleStrength` rules, which `strength()` doesn't see.
 */
export declare const getRules: (
  gameDifficultyRegistry?: GameDifficultyRegistry,
  clientRegistry?: ClientRegistry
) => BattleStrength[];
export default getRules;
