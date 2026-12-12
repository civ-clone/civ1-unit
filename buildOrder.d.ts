import { Artillery, Carrier } from './Units';
/**
 * Civilization's 28 units, in its unit table's order (civd `CIV.H` `UTYPE_*`, `ECONOMY.C` `find_slot`'s menu):
 * Settlers, Militia, Phalanx, Legion, Musketeers, Riflemen, Cavalry, Knights, Catapult, Cannon, Chariot, Armor, Mech.
 * Inf., Artillery, then the aircraft, the ships, Nuclear, Diplomat and Caravan. A city's build list keeps this order.
 */
export declare const buildItems: (typeof Artillery | typeof Carrier)[];
export default buildItems;
