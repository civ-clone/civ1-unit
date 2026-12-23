import {
  Irrigation,
  Mine,
  Railroad,
  Road,
} from '@civ-clone/civ1-world/TileImprovements';
import { Land as LandUnit, Naval } from '../Types';
import NonCombatant from '@civ-clone/base-unit-trait-non-combatant/NonCombatant';
import { InteractionRegistry } from '@civ-clone/core-diplomacy/InteractionRegistry';
import {
  TreatyLevel,
  hasTreatyLevel,
} from '@civ-clone/base-diplomacy/lib/treatyLevel';
import Player from '@civ-clone/core-player/Player';
import Tile from '@civ-clone/core-world/Tile';
import TileImprovement from '@civ-clone/core-tile-improvement/TileImprovement';
import { TileImprovementRegistry } from '@civ-clone/core-tile-improvement/TileImprovementRegistry';
import Unit from '@civ-clone/core-unit/Unit';
import { isA } from '@civ-clone/core-unit/traits';
import { WorkedTileRegistry } from '@civ-clone/core-city/WorkedTileRegistry';
import { holderOf as territoryHolderOf } from '@civ-clone/core-territory/TileOwner';

/**
 * The player `unit` has a peace treaty with whose land `tile` is, or `null`:
 * an improved tile (irrigation, a mine, a road or a railroad) one of that
 * player's cities is working, and a land unit that isn't a `NonCombatant` (a
 * Diplomat or a Caravan). Moving onto or pillaging such a tile breaks the treaty
 * (civ-clone/web-renderer#287).
 *
 * v474.05 keeps a map of who owns each tile (a city's radius when it's
 * founded, and every tile a city works, until a foreign unit steps on it):
 * here a tile counts while it's worked. In a game with borders (core-territory,
 * the Culture add-on), every tile a player holds is their land, improved or
 * not, as v474.05's map meant, sea as well as land, and a ship trespasses on it
 * as a land unit does.
 */
export const treatyPartner = (
  unit: Unit,
  tile: Tile,
  interactionRegistry: InteractionRegistry,
  tileImprovementRegistry: TileImprovementRegistry,
  workedTileRegistry: WorkedTileRegistry,
  holderOf: (tile: Tile) => Player | null = territoryHolderOf
): Player | null => {
  const onLand = isA(unit, LandUnit);

  if ((!onLand && !isA(unit, Naval)) || unit.hasTrait(NonCombatant)) {
    return null;
  }

  const holder = holderOf(tile);

  // Without borders, a ship trespasses on nobody's.
  if (holder === null && !onLand) {
    return null;
  }

  const workedTile =
    holder === null ? workedTileRegistry.getByTile(tile) : null;

  if (holder === null && workedTile === null) {
    return null;
  }

  const partner = holder ?? workedTile!.city().player();

  if (
    partner === unit.player() ||
    !hasTreatyLevel(
      { interactionRegistry },
      unit.player(),
      partner,
      TreatyLevel.Peace
    ) ||
    (holder === null &&
      !tileImprovementRegistry
        .getByTile(tile)
        .some((improvement: TileImprovement): boolean =>
          [Irrigation, Mine, Railroad, Road].some(
            (Improvement: typeof TileImprovement): boolean =>
              improvement instanceof Improvement
          )
        ))
  ) {
    return null;
  }

  return partner;
};

export default treatyPartner;
