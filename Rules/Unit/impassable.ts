import {
  InteractionRegistry,
  instance as interactionRegistryInstance,
} from '@civ-clone/core-diplomacy/InteractionRegistry';
import {
  TileImprovementRegistry,
  instance as tileImprovementRegistryInstance,
} from '@civ-clone/core-tile-improvement/TileImprovementRegistry';
import {
  WorkedTileRegistry,
  instance as workedTileRegistryInstance,
} from '@civ-clone/core-city/WorkedTileRegistry';
import {
  canTrespass,
  impassable,
  toPartnersLand,
} from '@civ-clone/base-unit-lifecycle/lib/impassable';
import {
  RuleRegistry,
  instance as ruleRegistryInstance,
} from '@civ-clone/core-rule/RuleRegistry';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import Impassable from '@civ-clone/core-world-path/Rules/Impassable';
import Player from '@civ-clone/core-player/Player';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
import mayEnterLand from '@civ-clone/base-diplomacy/lib/mayEnterLand';
import treatyPartner from '../../lib/treatyPartner';

export const getRules: (
  interactionRegistry?: InteractionRegistry,
  tileImprovementRegistry?: TileImprovementRegistry,
  workedTileRegistry?: WorkedTileRegistry,
  ruleRegistry?: RuleRegistry
) => Impassable[] = (
  interactionRegistry: InteractionRegistry = interactionRegistryInstance,
  tileImprovementRegistry: TileImprovementRegistry = tileImprovementRegistryInstance,
  workedTileRegistry: WorkedTileRegistry = workedTileRegistryInstance,
  ruleRegistry: RuleRegistry = ruleRegistryInstance
): Impassable[] => {
  // Whose land `tile` is, among `unit`'s treaty partners (`treatyPartner`, the Civ1 territory model), or `null`.
  //  Not one a rule lets it onto the land of (`MayEnterLand`).
  const partnerOf = (unit: Unit, tile: Tile): Player | null => {
    const partner = treatyPartner(
      unit,
      tile,
      interactionRegistry,
      tileImprovementRegistry,
      workedTileRegistry
    );

    return partner !== null &&
      mayEnterLand({ ruleRegistry }, unit, tile, partner)
      ? null
      : partner;
  };

  return [
    new Impassable(
      // Routes go round a treaty partner's land, so following one (a GoTo, a computer player's route) never breaks a
      //  treaty by accident (#287). Only a step from land onto land asks, or, in a game with
      //  borders, any step onto what that partner holds, as `action/sneak-move` does.
      'civ1-unit:unit/impassable/treaty-partners-land',
      new Criterion(canTrespass()),
      new Criterion(toPartnersLand(partnerOf)),
      new Effect(impassable)
    ),
  ];
};

export default getRules;
