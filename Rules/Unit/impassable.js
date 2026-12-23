"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const InteractionRegistry_1 = require("@civ-clone/core-diplomacy/InteractionRegistry");
const TileImprovementRegistry_1 = require("@civ-clone/core-tile-improvement/TileImprovementRegistry");
const WorkedTileRegistry_1 = require("@civ-clone/core-city/WorkedTileRegistry");
const impassable_1 = require("@civ-clone/base-unit-lifecycle/lib/impassable");
const RuleRegistry_1 = require("@civ-clone/core-rule/RuleRegistry");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Impassable_1 = require("@civ-clone/core-world-path/Rules/Impassable");
const mayEnterLand_1 = require("@civ-clone/base-diplomacy/lib/mayEnterLand");
const treatyPartner_1 = require("../../lib/treatyPartner");
const getRules = (interactionRegistry = InteractionRegistry_1.instance, tileImprovementRegistry = TileImprovementRegistry_1.instance, workedTileRegistry = WorkedTileRegistry_1.instance, ruleRegistry = RuleRegistry_1.instance) => {
    // Whose land `tile` is, among `unit`'s treaty partners (`treatyPartner`, the Civ1 territory model), or `null`.
    //  Not one a rule lets it onto the land of (`MayEnterLand`).
    const partnerOf = (unit, tile) => {
        const partner = (0, treatyPartner_1.default)(unit, tile, interactionRegistry, tileImprovementRegistry, workedTileRegistry);
        return partner !== null &&
            (0, mayEnterLand_1.default)({ ruleRegistry }, unit, tile, partner)
            ? null
            : partner;
    };
    return [
        new Impassable_1.default(
        // Routes go round a treaty partner's land, so following one (a GoTo, a computer player's route) never breaks a
        //  treaty by accident (#287). Only a step from land onto land asks, or, in a game with
        //  borders, any step onto what that partner holds, as `action/sneak-move` does.
        'civ1-unit:unit/impassable/treaty-partners-land', new Criterion_1.default((0, impassable_1.canTrespass)()), new Criterion_1.default((0, impassable_1.toPartnersLand)(partnerOf)), new Effect_1.default(impassable_1.impassable)),
    ];
};
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=impassable.js.map