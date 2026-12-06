"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = exports.stealableAdvances = void 0;
const CityBuildRegistry_1 = require("@civ-clone/core-city-build/CityBuildRegistry");
const CityImprovementRegistry_1 = require("@civ-clone/core-city-improvement/CityImprovementRegistry");
const CityRegistry_1 = require("@civ-clone/core-city/CityRegistry");
const Engine_1 = require("@civ-clone/core-engine/Engine");
const InteractionRegistry_1 = require("@civ-clone/core-diplomacy/InteractionRegistry");
const PlayerResearchRegistry_1 = require("@civ-clone/core-science/PlayerResearchRegistry");
const PlayerTreasuryRegistry_1 = require("@civ-clone/core-treasury/PlayerTreasuryRegistry");
const RuleRegistry_1 = require("@civ-clone/core-rule/RuleRegistry");
const Turn_1 = require("@civ-clone/core-turn-based-game/Turn");
const CityInvestigated_1 = require("@civ-clone/base-unit-action-investigate-city/Rules/CityInvestigated");
const CitySabotaged_1 = require("@civ-clone/base-unit-action-industrial-sabotage/Rules/CitySabotaged");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Embassy_1 = require("@civ-clone/base-unit-action-establish-embassy/Embassy");
const EmbassyEstablished_1 = require("@civ-clone/base-unit-action-establish-embassy/Rules/EmbassyEstablished");
const Yields_1 = require("@civ-clone/library-city/Yields");
const LeaderMet_1 = require("@civ-clone/base-unit-action-meet-with-leader/Rules/LeaderMet");
const CityImprovements_1 = require("@civ-clone/library-city/CityImprovements");
const RevoltIncited_1 = require("@civ-clone/base-unit-action-incite-revolt/Rules/RevoltIncited");
const SubvertCity_1 = require("@civ-clone/base-unit-action-incite-revolt/SubvertCity");
const stealAdvance_1 = require("../../lib/stealAdvance");
Object.defineProperty(exports, "stealableAdvances", { enumerable: true, get: function () { return stealAdvance_1.stealableAdvances; } });
const RuleIds_1 = require("../../RuleIds");
const AdvanceStolen_1 = require("@civ-clone/base-unit-action-steal-technology/AdvanceStolen");
const Low_1 = require("@civ-clone/core-rule/Priorities/Low");
const breakPeace_1 = require("../../lib/breakPeace");
const TechnologyStolen_1 = require("@civ-clone/base-unit-action-steal-technology/Rules/TechnologyStolen");
const UnitBribed_1 = require("@civ-clone/base-unit-action-bribe-unit/Rules/UnitBribed");
const Wonder_1 = require("@civ-clone/core-wonder/Wonder");
const homeCity_1 = require("../../lib/homeCity");
const pay_1 = require("@civ-clone/base-unit-agent/lib/pay");
const core_random_1 = require("@civ-clone/core-random");
const getRules = (cityBuildRegistry = CityBuildRegistry_1.instance, cityImprovementRegistry = CityImprovementRegistry_1.instance, cityRegistry = CityRegistry_1.instance, interactionRegistry = InteractionRegistry_1.instance, playerResearchRegistry = PlayerResearchRegistry_1.instance, playerTreasuryRegistry = PlayerTreasuryRegistry_1.instance, ruleRegistry = RuleRegistry_1.instance, turn = Turn_1.instance, engine = Engine_1.instance, randomNumberGenerator = core_random_1.instance) => {
    // Pays `cost` from `unit`'s owner's gold, if it has that much (base-unit-agent's `pay`).
    const pay = (unit, cost) => (0, pay_1.default)(unit.player(), cost, Yields_1.Gold, playerTreasuryRegistry), 
    // Whether an advance has been stolen from `city` since it last changed hands.
    robbed = (city) => interactionRegistry
        .entries()
        .some((interaction) => interaction instanceof AdvanceStolen_1.default &&
        interaction.city() === city);
    return [
        // A one-way record: the host has no embassy with the Diplomat's civilization unless it sends a Diplomat of its own.
        new EmbassyEstablished_1.default('civ1-unit:unit/embassy-established/register', new Effect_1.default((unit, city) => {
            interactionRegistry.register(new Embassy_1.default(unit.player(), city.player(), ruleRegistry, turn));
            engine.emit('player:embassy-established', unit.player(), city.player());
            return true;
        })),
        // What the Diplomat's owner sees is up to the client: the city, as its owner would.
        new CityInvestigated_1.default('civ1-unit:unit/city-investigated/emit', new Effect_1.default((unit, city) => {
            engine.emit('city:investigated', city, unit.player());
            return true;
        })),
        // v474.05 opens the contact screen, then the Diplomat's turn is over. The talks themselves are the client's.
        new LeaderMet_1.default('civ1-unit:unit/leader-met/meet', new Effect_1.default((unit, player) => {
            unit.moves().set(0);
            engine.emit('player:meet-with-leader', unit.player(), player);
        })),
        // v474.05 walks its list of advances from a random one and takes the first the victim has and the thief doesn't,
        //  which favours an advance after a run the thief already knows (`lib/stealAdvance`'s `firstStealableAdvance`,
        //  with the decompile). `civ1-enhanced` makes each as likely (civ-clone/web-renderer#58, #960). The city is marked
        //  as robbed, which any change of owner clears.
        new TechnologyStolen_1.default(RuleIds_1.STEAL_RULE, new Effect_1.default((unit, city) => {
            const thief = unit.player(), victim = city.player(), AdvanceType = (0, stealAdvance_1.firstStealableAdvance)(thief, victim, randomNumberGenerator, playerResearchRegistry);
            if (AdvanceType === null) {
                return false;
            }
            (0, stealAdvance_1.default)(thief, victim, city, AdvanceType, {
                engine,
                interactionRegistry,
                playerResearchRegistry,
                ruleRegistry,
                turn,
            });
            return true;
        })),
        // v474.05 tells the human "No new technology found." when its walk finds nothing, and keeps the Diplomat, with its
        //  moves, and the city unmarked; a theft at peace still ends the peace (civd `DIPLOMAT.C` `dip_menu`, civ-clone/web-renderer#972). Last, after whichever
        //  rule steals (this package's or `civ1-enhanced`'s): a city that is still not marked as robbed had nothing taken.
        new TechnologyStolen_1.default(RuleIds_1.NOTHING_FOUND_RULE, new Low_1.default(), new Effect_1.default((unit, city, action) => {
            if (robbed(city)) {
                return false;
            }
            // A theft at peace ends it all the same: v474.05 declares war before it looks.
            if (action !== undefined && (0, breakPeace_1.hasEnemy)(action)) {
                (0, breakPeace_1.default)(unit, action, interactionRegistry, ruleRegistry);
            }
            engine.emit('city:no-technology-found', city, unit.player());
            return false;
        })),
        // v474.05: a random improvement (never the Palace or a Wonder) half the time, or always if the shield box is
        //  empty; otherwise, or with nothing to destroy, the shield box is emptied.
        new CitySabotaged_1.default('civ1-unit:unit/city-sabotaged/sabotage', new Effect_1.default((unit, city) => {
            const cityBuild = cityBuildRegistry.getByCity(city), improvements = cityImprovementRegistry
                .getByCity(city)
                .filter((improvement) => !(improvement instanceof CityImprovements_1.Palace) &&
                !(improvement instanceof Wonder_1.default) &&
                !improvement.destroyed());
            if (improvements.length > 0 &&
                (cityBuild.progress().value() === 0 || randomNumberGenerator() < 0.5)) {
                const improvement = improvements[Math.floor(randomNumberGenerator() * improvements.length)];
                improvement.destroy();
                engine.emit('city:sabotaged', city, unit.player(), improvement);
                return;
            }
            const building = cityBuild.building();
            cityBuild.progress().set(0);
            engine.emit('city:sabotaged', city, unit.player(), building === null ? null : building.item());
        })),
        // The city changes hands as a conquered one does, through `City#capture`, with the action as its cause so the
        //  `Captured` rules can tell (civ-clone/web-renderer#58: the city shrinks, may lose buildings, and nearby units
        //  defect).
        new RevoltIncited_1.default('civ1-unit:unit/revolt-incited/capture', new Effect_1.default((unit, city, action) => {
            const originalPlayer = city.player();
            if (!pay(unit, action.cost())) {
                return false;
            }
            city.capture(unit.player(), action);
            engine.emit('city:incited', city, unit.player(), originalPlayer, action.cost(), action instanceof SubvertCity_1.default);
            return true;
        })),
        // v474.05 recreates the unit for the briber, which its `CreateUnit` homes in the nearest city if that's the
        //  briber's, and in none otherwise (Rome on 640K a Day, p356, "The Homeless Soldiers' Solution"; `lib/homeCity`).
        new UnitBribed_1.default('civ1-unit:unit/unit-bribed/transfer', new Effect_1.default((unit, target, action) => {
            const briber = unit.player(), previousOwner = target.player();
            if (!pay(unit, action.cost())) {
                return false;
            }
            target.transfer(briber, (0, homeCity_1.default)(briber, target.tile(), cityRegistry));
            engine.emit('unit:bribed', target, briber, previousOwner, action.cost());
            return true;
        })),
    ];
};
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=diplomat.js.map