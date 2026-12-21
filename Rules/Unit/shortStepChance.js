"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const Effect_1 = require("@civ-clone/core-rule/Effect");
const ShortStepChance_1 = require("@civ-clone/core-world-path/Rules/ShortStepChance");
const validateMove_1 = require("./validateMove");
const getRules = () => [
    new ShortStepChance_1.default(
    // How likely `validateMove` is to let a unit with `remaining` moves onto a
    // tile costing `cost`: `remaining / (cost × shortfallFactor)`, at most 1
    // (`succeedsShort`), for estimating a route's turns
    // (civ-clone/web-renderer#2290).
    'civ1-unit:unit/short-step-chance/shortfall', new Effect_1.default((unit, remaining, movement, cost) => cost <= 0 ? 1 : Math.min(1, remaining / (cost * validateMove_1.shortfallFactor)))),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=shortStepChance.js.map