import { Attack, Defence } from '@civ-clone/core-unit/Yields';
import {
  ClientRegistry,
  instance as clientRegistryInstance,
} from '@civ-clone/core-client/ClientRegistry';
import {
  GameDifficultyRegistry,
  instance as gameDifficultyRegistryInstance,
} from '@civ-clone/core-difficulty/GameDifficultyRegistry';
import BattleStrength from '@civ-clone/base-unit-action-attack/Rules/BattleStrength';
import Criterion from '@civ-clone/core-rule/Criterion';
import { DIFFICULTY_BATTLE_STRENGTH_RULE } from '../../RuleIds';
import Effect from '@civ-clone/core-rule/Effect';
import Unit from '@civ-clone/core-unit/Unit';
import isBarbarian from '@civ-clone/base-civilization-barbarian/isBarbarian';
import isHuman from '@civ-clone/civ1-difficulty/isHuman';
import { levelOf } from '@civ-clone/civ1-difficulty/level';

/** The highest level, Warlord, at which a computer player's attacks on the human are halved. */
export const HALVED_ATTACKS_UP_TO = 1;

/** The highest level, Chieftain, at which the human's attacks are doubled. */
export const DOUBLED_ATTACKS_UP_TO = 0;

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
export const attackMultipliers = (
  attacker: Unit,
  defender: Unit,
  level: number,
  clientRegistry: ClientRegistry
): [string, number][] => {
  const multipliers: [string, number][] = [];

  if (
    level <= HALVED_ATTACKS_UP_TO &&
    isHuman(defender.player(), clientRegistry)
  ) {
    multipliers.push(['Difficulty', 1 / 2]);
  }

  if (
    level <= DOUBLED_ATTACKS_UP_TO &&
    isHuman(attacker.player(), clientRegistry)
  ) {
    multipliers.push(['Difficulty', 2]);
  }

  return multipliers;
};

/**
 * The level's handicaps are part of the battle, not of what its computer players expect of one: v474.05 returns its
 *  estimate before applying them, so they are `BattleStrength` rules, which `strength()` doesn't see.
 */
export const getRules = (
  gameDifficultyRegistry: GameDifficultyRegistry = gameDifficultyRegistryInstance,
  clientRegistry: ClientRegistry = clientRegistryInstance
): BattleStrength[] => [
  new BattleStrength(
    DIFFICULTY_BATTLE_STRENGTH_RULE,
    new Criterion((attacker: Unit): boolean => !isBarbarian(attacker.player())),
    new Effect(
      (
        attacker: Unit,
        defender: Unit,
        attack: Attack,
        defence: Defence
      ): void => {
        let current = attack.value();

        attackMultipliers(
          attacker,
          defender,
          levelOf(gameDifficultyRegistry),
          clientRegistry
        ).forEach(([name, multiplier]): void => {
          attack.add(current * (multiplier - 1), name);

          current *= multiplier;
        });
      }
    )
  ),
];

export default getRules;
