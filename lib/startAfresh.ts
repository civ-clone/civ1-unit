import {
  RuleRegistry,
  instance as ruleRegistryInstance,
} from '@civ-clone/core-rule/RuleRegistry';
import { Fortified } from '../UnitImprovements';
import {
  StrategyNoteRegistry,
  instance as strategyNoteRegistryInstance,
} from '@civ-clone/core-strategy/StrategyNoteRegistry';
import {
  UnitImprovementRegistry,
  instance as unitImprovementRegistryInstance,
} from '@civ-clone/core-unit-improvement/UnitImprovementRegistry';
import Unit from '@civ-clone/core-unit/Unit';
import UnitImprovement from '@civ-clone/core-unit-improvement/UnitImprovement';
import { revokePromotions } from '@civ-clone/core-unit-promotion/promotions';
import { turnsAloftKey } from '../Rules/Player/turnEnd';

/**
 * Where a rule that takes the place of `unit/transferred/start-afresh` (`civ1-enhanced`'s) runs among the
 * `Transferred` rules: between `High` and `Normal`, so before `unit/transferred/emit` tells a client the unit has
 * changed sides, whichever package loads first. `start-afresh` itself is registered just before `emit`.
 */
export const START_AFRESH_PRIORITY = 1500;

/**
 * `unit`, which has just changed sides, arrives as a new unit would: not fortified, with no moves until its new
 * owner's turn and, an aircraft, with its fuel full; and with no promotions (not a veteran), unless `keepVeteran`. Shared by `civ1-unit`'s
 * `unit/transferred/start-afresh` and `civ1-enhanced`'s, which keeps the unit's veteran status.
 */
export const startAfresh = (
  unit: Unit,
  keepVeteran: boolean = false,
  unitImprovementRegistry: UnitImprovementRegistry = unitImprovementRegistryInstance,
  strategyNoteRegistry: StrategyNoteRegistry = strategyNoteRegistryInstance,
  ruleRegistry: RuleRegistry = ruleRegistryInstance
): void => {
  unitImprovementRegistry
    .getByUnit(unit)
    .filter(
      (improvement: UnitImprovement): boolean =>
        improvement instanceof Fortified
    )
    .forEach((improvement: UnitImprovement): void =>
      unitImprovementRegistry.unregister(improvement)
    );

  // Every promotion goes, so whatever a game keeps with them (experience) can follow (core-unit-promotion's
  //  `PromotionsRevoked`); `keepVeteran` keeps them all.
  revokePromotions(unit, keepVeteran ? 'none' : 'all', {
    ruleRegistry,
    unitImprovementRegistry,
  });

  const turnsAloft = strategyNoteRegistry.getByKey(turnsAloftKey(unit));

  if (turnsAloft) {
    strategyNoteRegistry.unregister(turnsAloft);
  }

  unit.setBusy();
  unit.moves().set(0);
  unit.applyVisibility();
};

export default startAfresh;
