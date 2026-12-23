"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = exports.pillageable = exports.pillageOrder = exports.terrainConversionDescription = exports.terrainConversions = void 0;
const Action_1 = require("@civ-clone/core-unit/Rules/Action");
const Types_1 = require("../../Types");
const TileOwner_1 = require("@civ-clone/core-territory/TileOwner");
const Actions_1 = require("../../Actions");
const CityGrowthRegistry_1 = require("@civ-clone/core-city-growth/CityGrowthRegistry");
const CityNameRegistry_1 = require("@civ-clone/core-civilization/CityNameRegistry");
const CityBuildRegistry_1 = require("@civ-clone/core-city-build/CityBuildRegistry");
const Engine_1 = require("@civ-clone/core-engine/Engine");
const CityRegistry_1 = require("@civ-clone/core-city/CityRegistry");
const CityImprovementRegistry_1 = require("@civ-clone/core-city-improvement/CityImprovementRegistry");
const LandMassRegistry_1 = require("@civ-clone/core-world/LandMassRegistry");
const PlayerResearchRegistry_1 = require("@civ-clone/core-science/PlayerResearchRegistry");
const PlayerTreasuryRegistry_1 = require("@civ-clone/core-treasury/PlayerTreasuryRegistry");
const diplomatCosts_1 = require("../../lib/diplomatCosts");
const AdvanceStolen_1 = require("@civ-clone/base-unit-action-steal-technology/AdvanceStolen");
const CityImprovements_1 = require("@civ-clone/library-city/CityImprovements");
const Terrains_1 = require("@civ-clone/civ1-world/Terrains");
const InteractionRegistry_1 = require("@civ-clone/core-diplomacy/InteractionRegistry");
const TileImprovements_1 = require("@civ-clone/civ1-world/TileImprovements");
const Types_2 = require("@civ-clone/core-terrain/Types");
const PathFinderRegistry_1 = require("@civ-clone/core-world-path/PathFinderRegistry");
const RuleRegistry_1 = require("@civ-clone/core-rule/RuleRegistry");
const StrategyNoteRegistry_1 = require("@civ-clone/core-strategy/StrategyNoteRegistry");
const StrategyRegistry_1 = require("@civ-clone/core-strategy/StrategyRegistry");
const TerrainFeatureRegistry_1 = require("@civ-clone/core-terrain-feature/TerrainFeatureRegistry");
const TileImprovementRegistry_1 = require("@civ-clone/core-tile-improvement/TileImprovementRegistry");
const TransportRegistry_1 = require("@civ-clone/core-unit-transport/TransportRegistry");
const Turn_1 = require("@civ-clone/core-turn-based-game/Turn");
const UnitRegistry_1 = require("@civ-clone/core-unit/UnitRegistry");
const UnitImprovementRegistry_1 = require("@civ-clone/core-unit-improvement/UnitImprovementRegistry");
const WorkedTileRegistry_1 = require("@civ-clone/core-city/WorkedTileRegistry");
const City_1 = require("@civ-clone/core-city/City");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Or_1 = require("@civ-clone/core-rule/Criteria/Or");
const Stowed_1 = require("@civ-clone/base-unit-action-embark/Busy/Stowed");
const sleepAboard_1 = require("../../lib/sleepAboard");
const RoutePlanner_1 = require("@civ-clone/base-unit-action-rules/lib/RoutePlanner");
const PlayerGovernmentRegistry_1 = require("@civ-clone/core-government/PlayerGovernmentRegistry");
const routeOrders_1 = require("../../lib/routeOrders");
const RuleIds_1 = require("../../RuleIds");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const SenateIntervenes_1 = require("@civ-clone/base-government-senate/Rules/SenateIntervenes");
const BuildOnCitySquare_1 = require("../BuildOnCitySquare");
const senate_1 = require("../../lib/senate");
const senate_2 = require("@civ-clone/base-government-senate/lib/senate");
const MayEnterLand_1 = require("@civ-clone/base-diplomacy/Rules/MayEnterLand");
const NonCombatant_1 = require("@civ-clone/base-unit-trait-non-combatant/NonCombatant");
const treatyLevel_1 = require("@civ-clone/base-diplomacy/lib/treatyLevel");
const mayEnterLand_1 = require("@civ-clone/base-diplomacy/lib/mayEnterLand");
const treatyPartner_1 = require("../../lib/treatyPartner");
const joinableCity_1 = require("@civ-clone/base-unit-action-join-city/joinableCity");
const Declarations_1 = require("@civ-clone/library-diplomacy/Declarations");
const mayBePillaged_1 = require("@civ-clone/base-unit-action-pillage/lib/mayBePillaged");
const Wonder_1 = require("@civ-clone/core-wonder/Wonder");
const civ1Distance_1 = require("@civ-clone/civ1-world/lib/civ1Distance");
const IgnoresZoneOfControl_1 = require("@civ-clone/base-unit-trait-ignores-zone-of-control/IgnoresZoneOfControl");
const traits_1 = require("@civ-clone/core-unit/traits");
const zoneOfControl_1 = require("@civ-clone/base-zone-of-control/lib/zoneOfControl");
const attack_1 = require("@civ-clone/base-unit-action-rules/lib/criteria/attack");
const domain_1 = require("@civ-clone/base-unit-action-rules/lib/criteria/domain");
const pillage_1 = require("@civ-clone/base-unit-action-rules/lib/criteria/pillage");
const diplomat_1 = require("@civ-clone/base-unit-action-rules/lib/criteria/diplomat");
const move_1 = require("@civ-clone/base-unit-action-rules/lib/criteria/move");
const CanEnter_1 = require("@civ-clone/core-unit/Rules/CanEnter");
const landing_1 = require("@civ-clone/base-unit-action-rules/lib/criteria/landing");
const nuclear_1 = require("@civ-clone/base-unit-action-rules/lib/criteria/nuclear");
const partners_1 = require("@civ-clone/base-unit-action-rules/lib/criteria/partners");
const peace_1 = require("@civ-clone/base-unit-action-rules/lib/criteria/peace");
const tradeRoute_1 = require("@civ-clone/base-unit-action-rules/lib/criteria/tradeRoute");
const worker_1 = require("@civ-clone/base-unit-action-rules/lib/criteria/worker");
const orders_1 = require("@civ-clone/base-unit-action-rules/lib/criteria/orders");
const transport_1 = require("@civ-clone/base-unit-action-rules/lib/criteria/transport");
const actionRules_1 = require("@civ-clone/base-unit-action-rules/lib/actionRules");
const Description_1 = require("@civ-clone/core-rule/Description");
const describedRule_1 = require("../../lib/describedRule");
const movementCost_1 = require("./movementCost");
/** The terrain each conversion changes, in the order its action rules are offered. */
exports.terrainConversions = [
    [Actions_1.ClearJungle, Terrains_1.Jungle],
    [Actions_1.ClearForest, Terrains_1.Forest],
    // The mine command: Civ1 turns each of these into Forest.
    [Actions_1.PlantForest, Terrains_1.Plains, Terrains_1.Grassland, Terrains_1.Jungle, Terrains_1.Swamp],
    [Actions_1.ClearSwamp, Terrains_1.Swamp],
];
/**
 * What a conversion's action rule says it does, for the Civilopedia (civ-clone/web-renderer#620): on each of its
 *  terrains, it turns the square into its `result`. Each line names the Settlers' order that does it (Irrigation for
 *  clearing, Mine for planting a forest; see `terrainJobImprovement`).
 */
const terrainConversionDescription = ([ActionType, ...terrains]) => new Description_1.default(...terrains.map((TerrainType) => ({
    type: 'converts_to',
    subject: TerrainType,
    terrain: ActionType.result,
    improvement: (0, movementCost_1.terrainJobImprovement)(ActionType),
})));
exports.terrainConversionDescription = terrainConversionDescription;
/**
 * What a pillage takes, in the order v474.05 takes it (`CONTROL.C`, the 'P' command, civ-clone/web-renderer#1061):
 *  Irrigation or a Mine, else the Railroad, else the Road. Nothing else on a square, such as Pollution, is pillaged.
 */
exports.pillageOrder = [
    TileImprovements_1.Irrigation,
    TileImprovements_1.Mine,
    TileImprovements_1.Railroad,
    TileImprovements_1.Road,
];
/** Whether the rule set itself has `improvement` pillaged: an add-on's is for its `Pillageable` rules to say (`mayBePillaged`). */
const pillageable = (improvement) => exports.pillageOrder.some((Improvement) => improvement instanceof Improvement);
exports.pillageable = pillageable;
const getRules = (cityNameRegistry = CityNameRegistry_1.instance, cityRegistry = CityRegistry_1.instance, ruleRegistry = RuleRegistry_1.instance, tileImprovementRegistry = TileImprovementRegistry_1.instance, unitImprovementRegistry = UnitImprovementRegistry_1.instance, unitRegistry = UnitRegistry_1.instance, terrainFeatureRegistry = TerrainFeatureRegistry_1.instance, transportRegistry = TransportRegistry_1.instance, turn = Turn_1.instance, interactionRegistry = InteractionRegistry_1.instance, workedTileRegistry = WorkedTileRegistry_1.instance, pathFinderRegistry = PathFinderRegistry_1.instance, strategyNoteRegistry = StrategyNoteRegistry_1.instance, cityGrowthRegistry = CityGrowthRegistry_1.instance, landMassRegistry = LandMassRegistry_1.instance, cityBuildRegistry = CityBuildRegistry_1.instance, cityImprovementRegistry = CityImprovementRegistry_1.instance, playerResearchRegistry = PlayerResearchRegistry_1.instance, playerTreasuryRegistry = PlayerTreasuryRegistry_1.instance, strategyRegistry = StrategyRegistry_1.instance, engine = Engine_1.instance, playerGovernmentRegistry = PlayerGovernmentRegistry_1.instance) => {
    // Where an aircraft moving onto `to` would land, for `land-aircraft`.
    const { landsInCity, landingTransport, canLandAircraft } = (0, landing_1.default)({
        cityRegistry,
        unitRegistry,
    });
    // The routes the `goto`, `road-to` and `railroad-to` criteria find, kept for the actions their effects build
    //  (civ-clone/web-renderer#307). Every action's criteria are validated before any effect runs, so `goto` comes before
    //  `road-to` and `railroad-to`, which reuse its route.
    const routePlanner = new RoutePlanner_1.default({
        engine,
        pathFinderRegistry,
        ruleRegistry,
        strategyNoteRegistry,
    });
    // An attack or a capture only once any peace has expired; the sneak forms of each (and every covert action) break an
    //  active one.
    const { atPeace, allPeaceExpired, allAtPeace, ownerPeaceExpired, peaceWithOwner, } = (0, peace_1.default)({ cityRegistry, interactionRegistry, unitRegistry }), 
    // Diplomats and Caravans (`NonCombatant`) never attack: v474.05 stops them before any combat. A Nuclear unit
    //  (`Detonates`) never fights: it detonates (`nuclear-attack`, below). A unit with no attack (Settlers, a Transport)
    //  can't attack: v474.05 lets it, and it always loses (#642).
    attackCriteria = (0, attack_1.attackCriteria)({ cityRegistry, unitRegistry }), 
    // Diplomats and Caravans never take a city: their own actions are what they can do to a foreign city.
    captureCityCriteria = (0, attack_1.captureCityCriteria)({
        cityRegistry,
        ruleRegistry,
        unitRegistry,
    });
    // The players a Nuclear unit would attack on `to`: those with a unit there, and the owner of a city there. In
    //  v474.05 it detonates when it attacks any unit, or moves into a rival's city, and never over empty land.
    const { nuclearTargets, nuclearAttackCriteria, noNuclearTargetAtPeace, anyNuclearTargetAtPeace, } = (0, nuclear_1.default)({ cityRegistry, unitRegistry }, atPeace);
    // Where a Caravan can set up a trade route (v474.05 `PlayerTurn.cs` L1802-L1890): any foreign city, but not from a
    //  ship; or one of its owner's own cities other than its home, 10 or more away, or on another continent while that
    //  city isn't building a Wonder (civ-clone/web-renderer#57).
    const { tradeRouteCriteria } = (0, tradeRoute_1.default)({ cityRegistry }, {
        qualifies: (home, city) => {
            if ((0, civ1Distance_1.default)(home.tile(), city.tile()) >= 10) {
                return true;
            }
            const building = cityBuildRegistry.getByCity(city).building();
            return (landMassRegistry.getByTile(home.tile()) !==
                landMassRegistry.getByTile(city.tile()) &&
                !(building !== null &&
                    Object.prototype.isPrototypeOf.call(Wonder_1.default, building.item())));
        },
    });
    // A Diplomat's actions on a rival's city (v474.05 `PlayerTurn.cs` L1802-L1905, civ-clone/web-renderer#58): next to
    //  it, with moves left, and not from a ship. Units in the city don't matter: the Diplomat never enters it.
    const { diplomatCriteria } = (0, diplomat_1.diplomat)({ cityRegistry }), 
    // Once per city, whether or not there's anything to take: v474.05 offers it against any city not already robbed,
    //  and the Diplomat that finds nothing says so (`diplomat`'s `NOTHING_FOUND_RULE`, civ-clone/web-renderer#972).
    canSteal = (0, diplomat_1.canSteal)({ cityRegistry }, (unit, city) => !interactionRegistry
        .entries()
        .some((interaction) => interaction instanceof AdvanceStolen_1.default &&
        interaction.city() === city)), 
    // One embassy with each civilization.
    hasNoEmbassy = (0, diplomat_1.hasNoEmbassy)({ cityRegistry, interactionRegistry }), 
    // A capital can't be incited.
    canIncite = (0, diplomat_1.canIncite)({ cityRegistry }, (city) => cityImprovementRegistry
        .getByCity(city)
        .some((improvement) => improvement instanceof CityImprovements_1.Palace && !improvement.destroyed())), 
    // A lone foreign unit, not in a city (v474.05 `F22_0000_0639`).
    bribeUnitCriteria = (0, diplomat_1.bribeUnitCriteria)({ cityRegistry, unitRegistry }), costToIncite = (to) => (0, diplomatCosts_1.inciteCost)(cityRegistry.getByTile(to), cityGrowthRegistry, cityImprovementRegistry, playerTreasuryRegistry, ruleRegistry);
    // A treaty partner's land (#287, `treatyPartner`): v474.05 asks about a move onto it from land, unless the unit's
    //  own units are there already (`CheckPlayerTurn.cs` ~L1662-1705), and about pillaging it.
    const partnerOf = (unit, tile) => (0, treatyPartner_1.default)(unit, tile, interactionRegistry, tileImprovementRegistry, workedTileRegistry), 
    // Whether `tile` is a partner's land that a rule lets `unit` onto (`MayEnterLand`).
    isLetIn = (unit, tile) => {
        const partner = partnerOf(unit, tile);
        return (partner !== null && (0, mayEnterLand_1.default)({ ruleRegistry }, unit, tile, partner));
    }, 
    // `onPartnersLand` is the first of their actions' criteria: it's the cheap one that rules most tiles out (most
    //  tiles aren't worked).
    { movePartner, onPartnersLand, offPartnersLand } = (0, partners_1.default)({
        // Our own units on the tile already let another follow them without asking, but not one that was let in: a
        //  Settlers a rule lets onto a partner's land doesn't bring an army in after it.
        unitRegistry: {
            getByTile: (tile) => unitRegistry.getByTile(tile).filter((unit) => !isLetIn(unit, tile)),
        },
    }, 
    // One that a rule lets in breaks no treaty by walking there.
    (unit, tile) => isLetIn(unit, tile) ? null : partnerOf(unit, tile)), 
    // Whose land pillaging `tile` damages. A city stops working a tile as another player's unit gets there, so one that
    //  was let in (`MayEnterLand`), its peace unbroken, would pillage it as nobody's: it's still the land of whoever
    //  let it in, where one of their cities could work it and no one else's could.
    pillagedPartnerOf = (unit, tile) => {
        const partner = partnerOf(unit, tile);
        if (partner !== null ||
            (0, TileOwner_1.holderOf)(tile) !== null ||
            unit.hasTrait(NonCombatant_1.default) ||
            workedTileRegistry.getByTile(tile) !== null ||
            ruleRegistry.get(MayEnterLand_1.default).length === 0) {
            return partner;
        }
        const owners = new Set(cityRegistry
            // With borders (core-territory), a city's land is what it holds.
            .filter((city) => !city.destroyed() &&
            (0, TileOwner_1.heldBy)(city) === null &&
            city.tiles().includes(tile))
            .map((city) => city.player())), [owner] = owners;
        return owners.size === 1 &&
            owner !== unit.player() &&
            (0, treatyLevel_1.hasTreatyLevel)({ interactionRegistry }, unit.player(), owner, treatyLevel_1.TreatyLevel.Peace) &&
            (0, mayEnterLand_1.default)({ ruleRegistry }, unit, tile, owner)
            ? owner
            : null;
    }, { pillagingPartnersLand, notPillagingPartnersLand } = (0, partners_1.default)({ unitRegistry }, pillagedPartnerOf);
    // The owner of the city on `to`, for the overruled forms of the actions on a city.
    const cityOwner = (unit, to) => cityRegistry.getByTile(to).player();
    // Every land unit but Diplomats and Caravans can pillage in Civ1, so Settlers (`Terraforms`) can as well as the
    //  military units (`Fortifies`). Kept in this shape, which the equivalence test checks: in Civ1 it is every land unit
    //  but the `NonCombatant`s.
    const pillageCriteria = (0, pillage_1.pillageCriteria)({ tileImprovementRegistry }, 
    // An add-on's improvements too (`Pillageable`).
    (0, mayBePillaged_1.default)(ruleRegistry, exports.pillageable)), 
    // Never on a city's square, as v474.05 (civd `CONTROL.C` ~331, `if ((map_flags(ku, jv) & 1) || ...)
    //  human_msg("*PILLAGE");`), where every city has a Road (civ-clone/web-renderer#1113).
    notInCity = new Criterion_1.default((unit, to) => cityRegistry.getByTile(to) === null), 
    // This is analogous to the original Civilization unit adjacency rules.
    // You may only move your `Unit` to the `Tile` if...
    moveCriteria = (0, move_1.default)({ cityRegistry, ruleRegistry, unitRegistry }, (0, zoneOfControl_1.default)(unitRegistry, {
        exemptMovers: [
            // ...it's not a `LandUnit` (`Air`, and `Naval` `Unit`s can ignore adjacency `Rule`s)...
            (unit, to, from) => !(0, traits_1.isA)(unit, Types_1.Land),
            // ...it ignores zones of control (a Diplomat or a Caravan)...
            (unit, to) => unit.hasTrait(IgnoresZoneOfControl_1.default),
        ],
        // ...there's not an enemy `Unit` adjacent to the current `Tile` and also the target `Tile`...
        exerts: (tileUnit, unit) => (0, traits_1.isA)(tileUnit, Types_1.Land) &&
            // Ignore `LandUnit`s in `Transport` on `Water`
            tileUnit.tile().terrain() instanceof Types_2.Land &&
            tileUnit.player() !== unit.player(),
        exemptMoves: [
            // ...unless you're moving to a `Tile` that already has one of your `Unit`s on...
            (unit, to, from) => unitRegistry
                .getByTile(to)
                .filter((tileUnit) => tileUnit.player() === unit.player()).length > 0,
            // ...or to, or from, one of your `City`s.
            (unit, to, from) => [from, to]
                .map((tile) => cityRegistry.getByTile(tile))
                .some((city) => city instanceof City_1.default && city.player() === unit.player()),
        ],
    }));
    // Terrain work, boarding and leaving transports, and the orders a unit is given on its own tile.
    const { fortifyCriteria, sleepCriteria, activateCriteria, disbandCriteria, noOrdersCriteria, foundCityCriteria, joinCityCriteria, setHomeCityCriteria, exploreCriteria, automateCriteria, } = (0, orders_1.default)({ cityRegistry, ruleRegistry, unitImprovementRegistry }), { embarkCriteria, disembarkCriteria, unloadCriteria } = (0, transport_1.default)({
        ruleRegistry,
        transportRegistry,
        unitRegistry,
    }), 
    // Not a land unit at sea, aboard a transport (civ-clone/web-renderer#1031).
    notAtSea = new Criterion_1.default((unit, to, from = unit.tile()) => !(0, sleepAboard_1.isLandUnitAtSea)(unit, from));
    // Landing from a ship, whoever's land it is.
    // Not onto another player's units: v474.05 refuses a land unit on Ocean any step onto them ("*AMPHIB", before
    //  any combat), so it can neither attack them nor land beside them (civ-clone/web-renderer#1606). Nor into
    //  another player's city: an empty one is taken (`capture-city`), not walked into.
    const landingCriteria = [
        ...disembarkCriteria,
        new Criterion_1.default((unit, to) => unitRegistry
            .getByTile(to)
            .every((tileUnit) => tileUnit.player() === unit.player())),
        new Criterion_1.default((unit, to) => {
            const city = cityRegistry.getByTile(to);
            return city === null || city.player() === unit.player();
        }),
    ], 
    // Off onto territory a treaty partner holds (core-territory), in a game with borders. Elsewhere a landing is free,
    //  as it was, on a partner's worked and improved land too.
    trespassesOnHeld = (unit, to, from) => (0, TileOwner_1.holderOf)(to) !== null && movePartner(unit, to, from) !== null, offHeldLand = new Criterion_1.default((unit, to, from = unit.tile()) => !trespassesOnHeld(unit, to, from)), 
    // Only from sea: in port a unit aboard can walk ashore, which `sneak-move` and `abort-move` ask about already.
    ontoHeldLand = new Criterion_1.default((unit, to, from = unit.tile()) => !from.isLand() && trespassesOnHeld(unit, to, from)), sneakAshore = (unit, to, from = unit.tile()) => new Actions_1.SneakMove(from, to, unit, movePartner(unit, to, from), ruleRegistry, transportRegistry.getByUnit(unit).transport());
    // The table, in the order the actions are offered: the AI takes the first action it's offered, and the UI lists them
    //  in this order. A Republic or Democracy can't break a treaty (#133): a row that would (`breaksTreaty`) is offered
    //  only without a Senate, and with one its `overruled/` form is offered instead, straight after it, which v474.05
    //  answers with "Overruled by the Senate. Action canceled." A blocked move has spent its cost already; a blocked
    //  attack keeps its moves (#133).
    const actions = (0, actionRules_1.default)('civ1-unit', [
        // First of the Diplomat's: v474.05's computer players only ever steal, and the AI takes the first action offered.
        {
            name: 'steal-technology',
            criteria: [
                ...diplomatCriteria,
                canSteal,
                new Criterion_1.default((unit, to) => !peaceWithOwner.validate(unit, to)),
            ],
            effect: (unit, to, from = unit.tile()) => new Actions_1.StealTechnology(from, to, unit, cityRegistry.getByTile(to), ruleRegistry),
        },
        {
            name: 'sneak-steal-technology',
            criteria: [...diplomatCriteria, canSteal, peaceWithOwner],
            effect: (unit, to, from = unit.tile()) => {
                const city = cityRegistry.getByTile(to);
                return new Actions_1.SneakStealTechnology(from, to, unit, city, city.player(), ruleRegistry);
            },
            breaksTreaty: {
                blocked: (unit, to, from) => new Actions_1.SneakStealTechnology(from, to, unit, cityRegistry.getByTile(to), cityOwner(unit, to), ruleRegistry),
            },
        },
        // v474.05 has no peace check on an embassy or an investigation, and neither breaks a treaty.
        {
            name: 'establish-embassy',
            criteria: [...diplomatCriteria, hasNoEmbassy],
            effect: (unit, to, from = unit.tile()) => new Actions_1.EstablishEmbassy(from, to, unit, cityRegistry.getByTile(to), ruleRegistry),
        },
        {
            name: 'investigate-city',
            criteria: [...diplomatCriteria],
            effect: (unit, to, from = unit.tile()) => new Actions_1.InvestigateCity(from, to, unit, cityRegistry.getByTile(to), ruleRegistry),
        },
        {
            name: 'industrial-sabotage',
            criteria: [...diplomatCriteria],
            effect: (unit, to, from = unit.tile()) => new Actions_1.IndustrialSabotage(from, to, unit, cityRegistry.getByTile(to), ruleRegistry),
        },
        // Offered whether or not the Diplomat's owner can afford it, so the price can be shown; the action refuses if
        //  not.
        {
            name: 'incite-revolt',
            criteria: [
                ...diplomatCriteria,
                canIncite,
                new Criterion_1.default((unit, to) => !peaceWithOwner.validate(unit, to)),
            ],
            effect: (unit, to, from = unit.tile()) => new Actions_1.InciteRevolt(from, to, unit, cityRegistry.getByTile(to), costToIncite(to), ruleRegistry),
        },
        // At peace, inciting ends the peace; subverting costs double and keeps it. v474.05 has no Senate check on either;
        //  inciting gets one here (#133).
        {
            name: 'sneak-incite-revolt',
            criteria: [...diplomatCriteria, canIncite, peaceWithOwner],
            effect: (unit, to, from = unit.tile()) => {
                const city = cityRegistry.getByTile(to);
                return new Actions_1.SneakInciteRevolt(from, to, unit, city, costToIncite(to), city.player(), ruleRegistry);
            },
            breaksTreaty: {
                blocked: (unit, to, from) => new Actions_1.SneakInciteRevolt(from, to, unit, cityRegistry.getByTile(to), costToIncite(to), cityOwner(unit, to), ruleRegistry),
            },
        },
        {
            name: 'subvert-city',
            criteria: [...diplomatCriteria, canIncite, peaceWithOwner],
            effect: (unit, to, from = unit.tile()) => new Actions_1.SubvertCity(from, to, unit, cityRegistry.getByTile(to), costToIncite(to) * 2, ruleRegistry),
        },
        // The Diplomat stays, with no moves left (v474.05 `F22_0000_0000`).
        {
            name: 'meet-with-leader',
            criteria: [...diplomatCriteria],
            effect: (unit, to, from = unit.tile()) => new Actions_1.MeetWithLeader(from, to, unit, cityRegistry.getByTile(to).player(), ruleRegistry),
        },
        // A lone foreign unit, not in a city, ships and aircraft included (v474.05 `F22_0000_0639`). There's no peace
        //  check, and the Diplomat keeps its moves.
        {
            name: 'bribe-unit',
            criteria: [...bribeUnitCriteria],
            effect: (unit, to, from = unit.tile()) => {
                const [target] = unitRegistry.getByTile(to);
                return new Actions_1.BribeUnit(from, to, unit, target, (0, diplomatCosts_1.bribeCost)(target, cityImprovementRegistry, playerTreasuryRegistry, ruleRegistry), ruleRegistry);
            },
        },
        // Before `move`, so the arrow keys and the AI take it first, as Civ1's AI does: it always sets up the route.
        //  `move` is still offered into one of the player's own cities, so the player can choose to keep moving.
        {
            name: 'establish-trade-route',
            criteria: [...tradeRouteCriteria],
            effect: (unit, to, from = unit.tile()) => new Actions_1.EstablishTradeRoute(from, to, unit, cityRegistry.getByTile(to), ruleRegistry),
        },
        // Before `move`, so it's the first action for a tile an aircraft can land on: the arrow keys and the AI take the
        // first action. `move` is still offered there, so a GoTo (and the action menu) can fly over instead.
        {
            name: 'land-aircraft',
            criteria: [
                Action_1.isNeighbouringTile,
                Action_1.hasMovesLeft,
                new Criterion_1.default((unit, to) => canLandAircraft(unit, to)),
                new Criterion_1.default((unit, to) => unitRegistry
                    .getByTile(to)
                    .every((tileUnit) => tileUnit.player() === unit.player())),
                // An add-on's `CanEnter` rules can keep it off the square, as they do a move.
                (0, CanEnter_1.canEnterCriterion)(ruleRegistry),
            ],
            effect: (unit, to, from = unit.tile()) => new Actions_1.LandAircraft(from, to, unit, 
            // A city with a Carrier in it: land in the city.
            landsInCity(unit, to) ? null : landingTransport(unit, to), ruleRegistry),
        },
        {
            name: 'move',
            criteria: [...moveCriteria, offPartnersLand],
            effect: (unit, to, from = unit.tile()) => new Actions_1.Move(from, to, unit, ruleRegistry),
        },
        // Onto a treaty partner's land (#287): Break treaty or, with a Senate, `Overruled`, then Cancel, which spends the
        //  move's cost (v474.05 takes it before asking).
        {
            name: 'sneak-move',
            criteria: [onPartnersLand, ...moveCriteria],
            effect: (unit, to, from = unit.tile()) => new Actions_1.SneakMove(from, to, unit, movePartner(unit, to, from), ruleRegistry),
            breaksTreaty: {
                blocked: (unit, to, from) => new Actions_1.SneakMove(from, to, unit, movePartner(unit, to, from), ruleRegistry),
                cost: (unit, to, from) => new Actions_1.Move(from, to, unit, ruleRegistry).movementCost(),
            },
        },
        {
            name: 'abort-move',
            criteria: [onPartnersLand, ...moveCriteria],
            effect: (unit, to, from = unit.tile()) => new Actions_1.AbortMove(from, to, unit, movePartner(unit, to, from), ruleRegistry),
        },
        {
            name: 'attack',
            // A land unit aboard a ship doesn't attack (v474.05 `CONTROL.C`, "*AMPHIB": civ-clone/web-renderer#1606).
            criteria: [...attackCriteria, notAtSea, allPeaceExpired],
            effect: (unit, to, from = unit.tile()) => new Actions_1.Attack(from, to, unit, ruleRegistry, unitRegistry),
        },
        {
            name: 'sneak-attack',
            criteria: [...attackCriteria, notAtSea, allAtPeace],
            effect: (unit, to, from = unit.tile()) => {
                const enemies = Array.from(new Set(unitRegistry
                    .getByTile(to)
                    .filter((tileUnit) => interactionRegistry
                    .getByPlayers(unit.player(), tileUnit.player())
                    .some((interaction) => interaction instanceof Declarations_1.Peace && interaction.active()))
                    .map((unit) => unit.player())));
                if (enemies.length > 1) {
                    console.warn('Multiple targets for declaring war:');
                    console.warn(enemies);
                    console.warn('core-unit/Rules/Unit/action.ts');
                }
                return new Actions_1.SneakAttack(from, to, unit, enemies[0], ruleRegistry, unitRegistry);
            },
            breaksTreaty: {
                blocked: (unit, to, from) => new Actions_1.SneakAttack(from, to, unit, unitRegistry.getByTile(to)[0].player(), ruleRegistry, unitRegistry),
            },
        },
        {
            name: 'nuclear-attack',
            criteria: [...nuclearAttackCriteria, noNuclearTargetAtPeace],
            effect: (unit, to, from = unit.tile()) => new Actions_1.NuclearAttack(from, to, unit, ruleRegistry),
        },
        {
            name: 'sneak-nuclear-attack',
            criteria: [...nuclearAttackCriteria, anyNuclearTargetAtPeace],
            effect: (unit, to, from = unit.tile()) => {
                const [enemy] = nuclearTargets(unit, to).filter((player) => atPeace(unit.player(), player));
                return new Actions_1.SneakNuclearAttack(from, to, unit, enemy, ruleRegistry);
            },
            breaksTreaty: {
                blocked: (unit, to, from) => new Actions_1.SneakNuclearAttack(from, to, unit, nuclearTargets(unit, to).filter((player) => atPeace(unit.player(), player))[0], ruleRegistry),
            },
        },
        // From a ship, an empty city is taken whatever the treaty, with nothing asked and the treaty kept: v474.05 asks
        //  about a treaty only for a move from land (`CONTROL.C` ~868, `gi != 10 && iw != 10`), and `capunit` checks none
        //  (civ-clone/web-renderer#1619).
        {
            name: 'capture-city',
            criteria: [
                ...captureCityCriteria,
                new Criterion_1.default((unit, to, from = unit.tile()) => ownerPeaceExpired.validate(unit, to, from) ||
                    (0, sleepAboard_1.isLandUnitAtSea)(unit, from)),
            ],
            effect: (unit, to, from = unit.tile()) => {
                const city = cityRegistry.getByTile(to);
                return new Actions_1.CaptureCity(from, to, unit, city, ruleRegistry);
            },
        },
        {
            name: 'sneak-capture-city',
            criteria: [...captureCityCriteria, peaceWithOwner, notAtSea],
            effect: (unit, to, from = unit.tile()) => {
                const city = cityRegistry.getByTile(to);
                return new Actions_1.SneakCaptureCity(from, to, unit, city, city.player(), ruleRegistry);
            },
            breaksTreaty: {
                blocked: (unit, to, from) => new Actions_1.SneakCaptureCity(from, to, unit, cityRegistry.getByTile(to), cityOwner(unit, to), ruleRegistry),
            },
        },
        {
            name: 'pillage',
            criteria: [...pillageCriteria, notInCity, notPillagingPartnersLand],
            effect: (unit, to, from = unit.tile()) => new Actions_1.Pillage(from, to, unit, ruleRegistry, tileImprovementRegistry, turn),
        },
        // Pillaging a treaty partner's land breaks the treaty (v474.05 `CheckPlayerTurn.cs` ~L642-686).
        {
            name: 'sneak-pillage',
            criteria: [...pillageCriteria, notInCity, pillagingPartnersLand],
            effect: (unit, to, from = unit.tile()) => new Actions_1.SneakPillage(from, to, unit, pillagedPartnerOf(unit, to), ruleRegistry, tileImprovementRegistry, turn),
            breaksTreaty: {
                blocked: (unit, to, from) => new Actions_1.SneakPillage(from, to, unit, pillagedPartnerOf(unit, to), ruleRegistry, tileImprovementRegistry, turn),
            },
        },
        {
            name: 'fortify',
            criteria: [...fortifyCriteria],
            effect: (unit, to, from = unit.tile()) => new Actions_1.Fortify(from, to, unit, ruleRegistry, turn, unitImprovementRegistry),
        },
        // Not a land unit `Stowed` aboard a transport: it's asleep aboard already, as v474.05 leaves a unit that boards
        //  one (`U.status |= 1`, CONTROL.C), and it goes wherever the transport goes. It can still be disbanded. One
        //  that has been woken at sea sleeps `Stowed` again (`lib/sleepAboard`), as v474.05 never wakes it there, rather
        //  than `Sleeping`, which wakes when a foreign unit comes into sight (civ-clone/web-renderer#1031). A land unit in
        //  port and an aircraft aboard a Carrier sleep as any unit does: v474.05 wakes those as `Sleeping` does.
        {
            name: 'sleep',
            criteria: [
                ...sleepCriteria,
                new Criterion_1.default((unit) => !((0, traits_1.isA)(unit, Types_1.Land) && unit.busy() instanceof Stowed_1.default)),
            ],
            effect: (unit, to, from = unit.tile()) => (0, sleepAboard_1.isLandUnitAtSea)(unit, from)
                ? new sleepAboard_1.Sleep(from, to, unit, ruleRegistry, turn, unitRegistry)
                : new Actions_1.Sleep(from, to, unit, ruleRegistry, turn, unitRegistry),
        },
        // Waking a unit that's asleep, fortified or busy with a job (civ-clone/web-renderer#160): its `Activate` rules
        //  (`activate.ts`) decide what that does. Not cargo: a unit `Stowed` aboard a transport is woken by unloading, and
        //  an aircraft collected by a Carrier stays active while stowed, so it would be offered this beside its own orders.
        {
            name: 'activate',
            criteria: [...activateCriteria],
            effect: (unit, to, from = unit.tile()) => new Actions_1.Activate(from, to, unit, ruleRegistry),
        },
        {
            name: 'disband',
            criteria: [...disbandCriteria],
            effect: (unit, to, from = unit.tile()) => new Actions_1.Disband(from, to, unit, ruleRegistry),
        },
        {
            name: 'no-orders',
            criteria: [...noOrdersCriteria],
            effect: (unit, to, from = unit.tile()) => new Actions_1.NoOrders(from, to, unit, ruleRegistry),
        },
        {
            name: 'found-city',
            criteria: [...foundCityCriteria],
            effect: (unit, to, from = unit.tile()) => new Actions_1.FoundCity(from, to, unit, cityNameRegistry, ruleRegistry, workedTileRegistry),
        },
        // On one of its player's cities, where `found-city` is not offered, so the two can share a key. The size limit is
        // a `CanJoinCity` rule (`canJoinCity.ts`).
        {
            name: 'join-city',
            criteria: [...joinCityCriteria],
            effect: (unit, to, from = unit.tile()) => new Actions_1.JoinCity(from, to, unit, (0, joinableCity_1.joinableCity)(unit, from, cityRegistry, ruleRegistry), ruleRegistry, cityGrowthRegistry),
        },
        // The improvements a unit builds, each with the action that builds it and what else it needs.
        ...[
            [
                TileImprovements_1.Irrigation,
                Actions_1.BuildIrrigation,
                // Water nearby: Civ1's River is a terrain, so it counts on the unit's own square as well as beside it.
                new Or_1.default(new Criterion_1.default((unit, to, from = unit.tile()) => from.terrain() instanceof Terrains_1.River), new Criterion_1.default((unit, to, from = unit.tile()) => from
                    .getAdjacent()
                    .some((tile) => tile.terrain() instanceof Terrains_1.River ||
                    tile.terrain() instanceof Types_2.Water ||
                    (tileImprovementRegistry
                        .getByTile(tile)
                        .some((improvement) => improvement instanceof TileImprovements_1.Irrigation) &&
                        !(0, domain_1.tileHasCity)(tile, cityRegistry))))),
            ],
            [TileImprovements_1.Mine, Actions_1.BuildMine],
            [TileImprovements_1.Road, Actions_1.BuildRoad],
            [
                TileImprovements_1.Railroad,
                Actions_1.BuildRailroad,
                (0, worker_1.requiresImprovement)({ tileImprovementRegistry }, TileImprovements_1.Road),
            ],
            // Never on a city's square, whatever a `BuildOnCitySquare` rule says: v474.05 refuses the order there
            //  (`CONTROL.C`, 'f', `map_flags & 0x21`; civ-clone/web-renderer#388).
            [
                TileImprovements_1.Fortress,
                Actions_1.BuildFortress,
                new Criterion_1.default((unit, to) => !(0, domain_1.tileHasCity)(to, cityRegistry)),
            ],
        ].map(([Improvement, ActionType, ...extra]) => ({
            improvement: Improvement,
            // On a city's square, only if no `BuildOnCitySquare` rule refuses it: Civ1's refuses a Railroad there
            //  (`NO_RAILROAD_IN_CITIES_RULE`, civ-clone/web-renderer#1029).
            extra: [
                ...extra,
                new Criterion_1.default((unit, to) => !(0, domain_1.tileHasCity)(to, cityRegistry) ||
                    ruleRegistry
                        .process(BuildOnCitySquare_1.default, to, Improvement, unit.player())
                        .every((allowed) => allowed)),
            ],
            effect: (unit, to, from = unit.tile()) => new ActionType(from, to, unit, ruleRegistry, turn),
        })),
        // The terrain each conversion changes.
        ...exports.terrainConversions.map(([ActionType, ...terrains]) => ({
            conversion: ActionType,
            terrains,
            effect: (unit, to, from = unit.tile()) => new ActionType(from, to, unit, ruleRegistry, terrainFeatureRegistry, turn),
        })),
        // Only on a polluted tile, as v474.05's menu offers it (`GameMenus.cs` L308, civ-clone/web-renderer#32).
        {
            name: 'clean-pollution',
            criteria: (0, worker_1.cleanPollution)({ tileImprovementRegistry }, TileImprovements_1.Pollution),
            effect: (unit, to, from = unit.tile()) => new Actions_1.CleanPollution(from, to, unit, ruleRegistry, tileImprovementRegistry, turn),
        },
        {
            name: 'embark',
            criteria: [...embarkCriteria],
            effect: (unit, to, from = unit.tile()) => {
                const [transport] = unitRegistry
                    .getByTile(to)
                    .filter((tileUnit) => tileUnit instanceof Types_1.NavalTransport)
                    .filter((tileUnit) => tileUnit.hasCapacity() &&
                    tileUnit.canStow(unit));
                return new Actions_1.Embark(from, to, unit, transport, ruleRegistry);
            },
        },
        // `transportRegistry.hasUnit` first, as in `movementCost.ts`: it's asked of every tile beside every unit the AI
        //  considers moving. An aircraft takes off with a plain `Move` instead (`moved/take-off` unloads it), because
        //  `Disembark` ends the unit's turn, and an aircraft that has just taken off needs its moves. `moved/take-off`
        //  also unloads a unit that walks off a ship in a city with a `Move`.
        {
            name: 'disembark',
            criteria: [...landingCriteria, offHeldLand],
            effect: (unit, to, from = unit.tile()) => {
                const transport = transportRegistry.getByUnit(unit).transport();
                return new Actions_1.Disembark(from, to, unit, transport, ruleRegistry);
            },
        },
        // Off a ship onto a treaty partner's territory, in a game with borders: asked about as `sneak-move` is. Elsewhere a
        //  landing never is.
        {
            name: 'sneak-disembark',
            criteria: [...landingCriteria, ontoHeldLand],
            effect: sneakAshore,
            breaksTreaty: {
                blocked: sneakAshore,
                cost: (unit, to, from) => new Actions_1.Move(from, to, unit, ruleRegistry).movementCost(),
            },
        },
        {
            name: 'abort-disembark',
            criteria: [...landingCriteria, ontoHeldLand],
            effect: (unit, to, from = unit.tile()) => new Actions_1.AbortMove(from, to, unit, movePartner(unit, to, from), ruleRegistry),
        },
        {
            name: 'unload',
            criteria: [...unloadCriteria],
            effect: (unit, to, from = unit.tile()) => new Actions_1.Unload(from, to, unit, ruleRegistry),
        },
        // Before `road-to` and `railroad-to`, which reuse the route it finds. The `GoTo` follows the route that was found
        //  to offer it, rather than searching for it again when it's performed (civ-clone/web-renderer#307).
        {
            name: 'goto',
            criteria: [
                Action_1.hasMovesLeft,
                new Criterion_1.default((unit, to, from) => to !== from && !to.isNeighbourOf(from)),
                routePlanner.goTo(),
            ],
            effect: routePlanner.goToEffect(Actions_1.GoTo),
        },
        // Road to and Railroad to (civ-clone/web-renderer#195): a worker goes to a distant square, building on each
        //  square of the way where it's offered the build. Which of them a unit may be given is `routeOrders`'s.
        ...[
            [Actions_1.RoadTo, 'road-to'],
            [Actions_1.RailroadTo, 'railroad-to'],
        ].map(([RouteAction, name]) => ({
            name,
            criteria: [
                Action_1.hasMovesLeft,
                new Criterion_1.default((unit, to, from) => to !== from && !to.isNeighbourOf(from)),
                new Criterion_1.default((unit) => (0, routeOrders_1.default)(unit, playerResearchRegistry).includes(RouteAction)),
                routePlanner.route(),
            ],
            effect: routePlanner.routeEffect(RouteAction),
        })),
        {
            name: 'set-home-city',
            criteria: [...setHomeCityCriteria],
            effect: (unit, to, from) => new Actions_1.SetHomeCity(from, to, unit, ruleRegistry, cityRegistry),
        },
        // Standing orders, run by the game's strategies (`base-strategy-explore`, `base-strategy-terrain-work`). Offered
        //  whether or not the game has the strategy: without it, the order hands the unit straight back.
        {
            name: 'explore',
            // Land units that fight (and Diplomats and Caravans, which have `Fortifies` too) and ships. Not Settlers, which
            //  have work to do, nor aircraft, which have fuel to mind.
            // Nor a land unit at sea, aboard a transport: it has nothing to explore from there (civ-clone/web-renderer#1031).
            criteria: [...exploreCriteria, notAtSea],
            effect: (unit, to, from = unit.tile()) => new Actions_1.Explore(from, to, unit, ruleRegistry, strategyRegistry, strategyNoteRegistry, { pathFinderRegistry, unitRegistry }),
        },
        {
            name: 'automate',
            // Nor at sea, aboard a transport, as `explore`: it has no work to do from there.
            criteria: [...automateCriteria, notAtSea],
            effect: (unit, to, from = unit.tile()) => new Actions_1.Automate(from, to, unit, ruleRegistry, strategyRegistry, strategyNoteRegistry, { pathFinderRegistry, unitRegistry }),
        },
    ], {
        ruleRegistry,
        // The treaty partner is the owner of the city or units on the target square, or else the player whose worked
        //  land it is (`treatyPartner`). Civ1's Senate rule doesn't read it.
        hasSenate: (player, other, unit, to) => (0, senate_2.default)(player, other !== null && other !== void 0 ? other : (0, treatyPartner_1.default)(unit, to, interactionRegistry, tileImprovementRegistry, workedTileRegistry), { reason: 'break-treaty' }, ruleRegistry),
        cityRegistry,
        unitRegistry,
    });
    return [
        // The conversions' rules, made by `actionRules`, which takes no description: each as its own rule that says what it
        //  does, in the same place (civ-clone/web-renderer#620).
        ...actions.map((rule) => {
            const conversion = exports.terrainConversions.find(([ActionType]) => rule.id() === (0, actionRules_1.actionId)('civ1-unit', `terrain/${ActionType.name}`));
            return conversion === undefined
                ? rule
                : (0, describedRule_1.default)(rule, (0, exports.terrainConversionDescription)(conversion));
        }),
        // Civ1 builds no Railroad on a city's square (v474.05 `CONTROL.C`, the 'r' command, `fz & 1`,
        //  civ-clone/web-renderer#1029). Its own rule, so a rule set can supersede it to allow one.
        new BuildOnCitySquare_1.default(RuleIds_1.NO_RAILROAD_IN_CITIES_RULE, new Criterion_1.default((tile, Improvement) => Improvement === TileImprovements_1.Railroad), new Effect_1.default(() => false)),
        // The Republic's and Democracy's Senate won't let the player break a treaty (v474.05 `F0_29f3_0c9e`, #133). The
        //  rows above ask it through `SenateIntervenes`, so another rule set's Senate can answer differently.
        new SenateIntervenes_1.default(RuleIds_1.SENATE_RULE, new Effect_1.default((player) => (0, senate_1.default)(player, playerGovernmentRegistry))),
    ];
};
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=action.js.map