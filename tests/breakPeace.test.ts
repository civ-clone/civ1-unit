import {
  SneakAttack,
  SneakCaptureCity,
  SneakInciteRevolt,
  SneakMove,
  SneakNuclearAttack,
  SneakPillage,
  SneakStealTechnology,
} from '../Actions';
import Action from '@civ-clone/core-unit/Action';
import InteractionRegistry from '@civ-clone/core-diplomacy/InteractionRegistry';
import Never from '@civ-clone/core-diplomacy/Expiries/Never';
import { Peace } from '@civ-clone/library-diplomacy/Declarations';
import Player from '@civ-clone/core-player/Player';
import RuleRegistry from '@civ-clone/core-rule/RuleRegistry';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
import UnitRegistry from '@civ-clone/core-unit/UnitRegistry';
import breakPeace from '../lib/breakPeace';
import { expect } from 'chai';
import { hasVendetta } from '@civ-clone/library-diplomacy/lib/holds';

// civ-clone/web-renderer#398: which treaty-breaking actions leave the other player a Vendetta, as v474.05 has it.
describe('breakPeace', (): void => {
  (
    [
      [SneakAttack, true],
      [SneakInciteRevolt, true],
      [SneakCaptureCity, false],
      [SneakStealTechnology, false],
      [SneakMove, false],
      [SneakPillage, false],
    ] as [new (...args: any[]) => Action, boolean][]
  ).forEach(([ActionType, grudge]) =>
    it(`should end the peace and leave ${grudge ? 'a' : 'no'} Vendetta for ${
      ActionType.name
    }`, (): void => {
      const ruleRegistry = new RuleRegistry(),
        interactionRegistry = new InteractionRegistry(),
        player = new Player(ruleRegistry),
        enemy = new Player(ruleRegistry),
        peace = new Peace(player, enemy, new Never(), ruleRegistry),
        unit = { player: () => player } as unknown as Unit,
        action = Object.assign(Object.create(ActionType.prototype), {
          enemy: () => enemy,
        }) as Action;

      interactionRegistry.register(peace);

      breakPeace(
        unit,
        action,
        interactionRegistry,
        ruleRegistry,
        new UnitRegistry()
      );

      expect(peace.active()).false;
      expect(hasVendetta(enemy, player, interactionRegistry)).equal(grudge);
      expect(hasVendetta(player, enemy, interactionRegistry)).false;
    })
  );

  it("should leave a Vendetta for a nuclear attack only when it is sent at the other player's units", (): void => {
    [true, false].forEach((defended: boolean): void => {
      const ruleRegistry = new RuleRegistry(),
        interactionRegistry = new InteractionRegistry(),
        player = new Player(ruleRegistry),
        enemy = new Player(ruleRegistry),
        peace = new Peace(player, enemy, new Never(), ruleRegistry),
        target = {} as Tile,
        action = Object.assign(Object.create(SneakNuclearAttack.prototype), {
          enemy: () => enemy,
          to: () => target,
        }) as Action;

      interactionRegistry.register(peace);

      breakPeace(
        { player: () => player } as unknown as Unit,
        action,
        interactionRegistry,
        ruleRegistry,
        {
          getByTile: (tile: Tile) =>
            defended && tile === target ? [{ player: () => enemy }] : [],
        } as unknown as UnitRegistry
      );

      expect(peace.active()).false;
      expect(hasVendetta(enemy, player, interactionRegistry)).equal(defended);
    });
  });
});
