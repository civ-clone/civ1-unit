"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = exports.attackMultipliers = exports.DOUBLED_ATTACKS_UP_TO = exports.HALVED_ATTACKS_UP_TO = void 0;
const ClientRegistry_1 = require("@civ-clone/core-client/ClientRegistry");
const GameDifficultyRegistry_1 = require("@civ-clone/core-difficulty/GameDifficultyRegistry");
const BattleStrength_1 = require("@civ-clone/base-unit-action-attack/Rules/BattleStrength");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const RuleIds_1 = require("../../RuleIds");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const isBarbarian_1 = require("@civ-clone/base-civilization-barbarian/isBarbarian");
const isHuman_1 = require("@civ-clone/civ1-difficulty/isHuman");
const level_1 = require("@civ-clone/civ1-difficulty/level");
/** The highest level, Warlord, at which a computer player's attacks on the human are halved. */
exports.HALVED_ATTACKS_UP_TO = 1;
/** The highest level, Chieftain, at which the human's attacks are doubled. */
exports.DOUBLED_ATTACKS_UP_TO = 0;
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
const attackMultipliers = (attacker, defender, level, clientRegistry) => {
    const multipliers = [];
    if (level <= exports.HALVED_ATTACKS_UP_TO &&
        (0, isHuman_1.default)(defender.player(), clientRegistry)) {
        multipliers.push(['Difficulty', 1 / 2]);
    }
    if (level <= exports.DOUBLED_ATTACKS_UP_TO &&
        (0, isHuman_1.default)(attacker.player(), clientRegistry)) {
        multipliers.push(['Difficulty', 2]);
    }
    return multipliers;
};
exports.attackMultipliers = attackMultipliers;
/**
 * The level's handicaps are part of the battle, not of what its computer players expect of one: v474.05 returns its
 *  estimate before applying them, so they are `BattleStrength` rules, which `strength()` doesn't see.
 */
const getRules = (gameDifficultyRegistry = GameDifficultyRegistry_1.instance, clientRegistry = ClientRegistry_1.instance) => [
    new BattleStrength_1.default(RuleIds_1.DIFFICULTY_BATTLE_STRENGTH_RULE, new Criterion_1.default((attacker) => !(0, isBarbarian_1.default)(attacker.player())), new Effect_1.default((attacker, defender, attack, defence) => {
        let current = attack.value();
        (0, exports.attackMultipliers)(attacker, defender, (0, level_1.levelOf)(gameDifficultyRegistry), clientRegistry).forEach(([name, multiplier]) => {
            attack.add(current * (multiplier - 1), name);
            current *= multiplier;
        });
    })),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=battleStrength.js.map