import { Attack, Defence } from '@civ-clone/core-unit/Yields';
import {
  Chieftain,
  Emperor,
  Prince,
  Warlord,
} from '@civ-clone/civ1-difficulty/Difficulties';
import AIClient from '@civ-clone/core-ai-client/AIClient';
import Barbarian from '@civ-clone/base-civilization-barbarian/Barbarian';
import BattleStrength from '@civ-clone/base-unit-action-attack/Rules/BattleStrength';
import Client from '@civ-clone/core-client/Client';
import ClientRegistry from '@civ-clone/core-client/ClientRegistry';
import Difficulty from '@civ-clone/core-difficulty/Difficulty';
import GameDifficultyRegistry from '@civ-clone/core-difficulty/GameDifficultyRegistry';
import Player from '@civ-clone/core-player/Player';
import RuleRegistry from '@civ-clone/core-rule/RuleRegistry';
import Unit from '@civ-clone/core-unit/Unit';
import battleStrength from '../Rules/Unit/battleStrength';
import { expect } from 'chai';

describe('battleStrength', (): void => {
  const setUp = (Level: typeof Difficulty | null) => {
      const difficulty = new GameDifficultyRegistry(),
        clients = new ClientRegistry(),
        rules = new RuleRegistry(),
        human = new Player(),
        rival = new Player(),
        computer = new Player(),
        barbarians = new Player();

      [human, rival, computer].forEach((player: Player): void => {
        player.civilization = (): never => {
          throw new Error('No civilization');
        };
      });
      (barbarians as any).civilization = () => new Barbarian();

      if (Level !== null) {
        difficulty.set(Level);
      }

      clients.register(
        new Client(human),
        new Client(rival),
        new AIClient(computer),
        new AIClient(barbarians)
      );
      rules.register(...battleStrength(difficulty, clients));

      return { barbarians, computer, human, rival, rules };
    },
    unit = (player: Player): Unit =>
      ({ player: () => player } as unknown as Unit),
    // The attack `attacker` fights `defender` at in battle, from 4.
    fight = (
      rules: RuleRegistry,
      attacker: Player,
      defender: Player
    ): number => {
      const attack = new Attack(4);

      rules.process(
        BattleStrength,
        unit(attacker),
        unit(defender),
        attack,
        new Defence(1)
      );

      return attack.value();
    };

  (
    [
      // Level, computer attacks human, human attacks computer, computer attacks computer, human attacks human
      [Chieftain, 2, 8, 4, 4],
      [Warlord, 2, 4, 4, 2],
      [Prince, 4, 4, 4, 4],
      [Emperor, 4, 4, 4, 4],
      [null, 4, 4, 4, 4],
    ] as [typeof Difficulty | null, number, number, number, number][]
  ).forEach(
    ([Level, computerOnHuman, humanOnComputer, computers, humans]): void => {
      it(`should give the level's handicaps on ${
        Level?.name ?? 'no level (King)'
      }`, (): void => {
        const { computer, human, rival, rules } = setUp(Level);

        expect([
          fight(rules, computer, human),
          fight(rules, human, computer),
          fight(rules, computer, computer),
          fight(rules, human, rival),
        ]).to.deep.equal([computerOnHuman, humanOnComputer, computers, humans]);
      });
    }
  );

  it("should leave the barbarians' attacks alone, and double the human's on them on Chieftain", (): void => {
    const { barbarians, human, rules } = setUp(Chieftain);

    expect([
      fight(rules, barbarians, human),
      fight(rules, human, barbarians),
    ]).to.deep.equal([4, 8]);
  });
});
