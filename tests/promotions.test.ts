import { Fortified, Veteran } from '../UnitImprovements';
import Effect from '@civ-clone/core-rule/Effect';
import Player from '@civ-clone/core-player/Player';
import Promotion from '@civ-clone/core-unit-promotion/Promotion';
import PromotionsRevoked from '@civ-clone/core-unit-promotion/Rules/PromotionsRevoked';
import RuleRegistry from '@civ-clone/core-rule/RuleRegistry';
import { Spearman } from '../Units';
import StrategyNoteRegistry from '@civ-clone/core-strategy/StrategyNoteRegistry';
import TransportRegistry from '@civ-clone/core-unit-transport/TransportRegistry';
import Unit from '@civ-clone/core-unit/Unit';
import UnitImprovementRegistry from '@civ-clone/core-unit-improvement/UnitImprovementRegistry';
import { expect } from 'chai';
import setUpCity from '@civ-clone/civ1-city/tests/lib/setUpCity';
import startAfresh from '../lib/startAfresh';
import unitYield from '../Rules/Unit/yield';

class Sentry extends Promotion {}

const setUp = async () => {
  const ruleRegistry = new RuleRegistry(),
    unitImprovementRegistry = new UnitImprovementRegistry(),
    revoked: [Unit, string[], boolean][] = [],
    city = await setUpCity({ ruleRegistry }),
    unit = new Spearman(city, new Player(), city.tile(), ruleRegistry);

  ruleRegistry.register(
    new PromotionsRevoked(
      new Effect(
        (unit: Unit, promotions: Promotion[], everything: boolean): void => {
          revoked.push([
            unit,
            promotions.map(
              (promotion: Promotion): string => promotion.constructor.name
            ),
            everything,
          ]);
        }
      )
    )
  );

  unitImprovementRegistry.register(
    new Fortified(unit),
    new Veteran(unit),
    new Sentry(unit)
  );

  const names = (): string[] =>
    unitImprovementRegistry
      .getByUnit(unit)
      .map((improvement) => improvement.constructor.name);

  return { names, revoked, ruleRegistry, unit, unitImprovementRegistry };
};

describe('promotions', (): void => {
  it('has Veteran as a promotion', (): void => {
    expect(Veteran.prototype).instanceof(Promotion);
    expect(Veteran.name).equal('Veteran');
  });

  it("keeps the veteran's yield rules' ids", (): void => {
    const ids = unitYield(
      new UnitImprovementRegistry(),
      new RuleRegistry(),
      new TransportRegistry()
    ).map((rule) => rule.id());

    const at = ids.indexOf('civ1-unit:unit/yield/improvement/Veteran/Attack');

    // Attack then Defence, straight after the unit table's rules and before the first transport's capacity.
    expect(ids.slice(at - 1, at + 3)).to.eql([
      null,
      'civ1-unit:unit/yield/improvement/Veteran/Attack',
      'civ1-unit:unit/yield/improvement/Veteran/Defence',
      'civ1-unit:unit/yield/capacity/Trireme',
    ]);
  });

  it("takes every promotion from a unit that starts afresh, through the game's rules", async (): Promise<void> => {
    const { names, revoked, ruleRegistry, unit, unitImprovementRegistry } =
      await setUp();

    startAfresh(
      unit,
      false,
      unitImprovementRegistry,
      new StrategyNoteRegistry(),
      ruleRegistry
    );

    expect(names()).to.eql([]);
    expect(revoked).to.eql([[unit, ['Veteran', 'Sentry'], true]]);
  });

  it('keeps every promotion when asked to keep its veteran status, and revokes nothing', async (): Promise<void> => {
    const { names, revoked, ruleRegistry, unit, unitImprovementRegistry } =
      await setUp();

    startAfresh(
      unit,
      true,
      unitImprovementRegistry,
      new StrategyNoteRegistry(),
      ruleRegistry
    );

    expect(names()).to.eql(['Veteran', 'Sentry']);
    expect(revoked).to.eql([]);
  });
});
