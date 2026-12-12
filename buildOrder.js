"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.buildItems = void 0;
const Units_1 = require("./Units");
/**
 * Civilization's 28 units, in its unit table's order (civd `CIV.H` `UTYPE_*`, `ECONOMY.C` `find_slot`'s menu):
 * Settlers, Militia, Phalanx, Legion, Musketeers, Riflemen, Cavalry, Knights, Catapult, Cannon, Chariot, Armor, Mech.
 * Inf., Artillery, then the aircraft, the ships, Nuclear, Diplomat and Caravan. A city's build list keeps this order.
 */
exports.buildItems = [
    Units_1.Settlers,
    Units_1.Warrior,
    Units_1.Spearman,
    Units_1.Swordman,
    Units_1.Musketman,
    Units_1.Rifleman,
    Units_1.Horseman,
    Units_1.Knight,
    Units_1.Catapult,
    Units_1.Cannon,
    Units_1.Chariot,
    Units_1.Tank,
    Units_1.MechanizedInfantry,
    Units_1.Artillery,
    Units_1.Fighter,
    Units_1.Bomber,
    Units_1.Trireme,
    Units_1.Sail,
    Units_1.Frigate,
    Units_1.Ironclad,
    Units_1.Cruiser,
    Units_1.Battleship,
    Units_1.Submarine,
    Units_1.Carrier,
    Units_1.Transport,
    Units_1.Nuclear,
    Units_1.Diplomat,
    Units_1.Caravan,
];
exports.default = exports.buildItems;
//# sourceMappingURL=buildOrder.js.map