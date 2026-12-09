# civ1-unit

A collection of `Rule`s related to `Unit` values and functionality. Should be in-line with Civ 1.

## The Senate

A Republic's or Democracy's Senate won't let its player break a treaty: an action that would is offered only in its
`Overruled` form. The Senate is a `SenateIntervenes` rule from `base-government-senate`, `civ1-unit:player/senate-intervenes`
(`RuleIds.SENATE_RULE`), returned with the unit actions by `Rules/Unit/action`. The actions ask the rules of the registry
passed to `action()`, the one its rules are registered in, so a rule set can add a `SenateIntervenes` rule of its own or
replace this one by id.

## Railroads and cities

As in v474.05, Settlers can't build a Railroad on a city's square, and a land unit moves for nothing from a square with
a Railroad and a Road to one with a Road, so a train runs into a city, which has no Railroad, for nothing, and out of it
for a road move (civ-clone/web-renderer#1029). Each is a rule a rule set can supersede by id, as `civ1-enhanced`'s
`railroads-in-cities` does:

- `civ1-unit:tile-improvement/build-on-city-square/no-railroad` (`RuleIds.NO_RAILROAD_IN_CITIES_RULE`), a
  `BuildOnCitySquare` rule (`Rules/BuildOnCitySquare`), returned with the unit actions by `Rules/Unit/action`. Every
  tile improvement's action asks these rules on a city's square, with `Available`'s arguments, and any that answers
  `false` refuses it.
- `civ1-unit:unit/movement-cost/railroad` (`RuleIds.RAILROAD_MOVEMENT_RULE`), a `MovementCost` rule. v474.05 gives this
  only to the human's units moving by hand, not to the computer players' or to a goto (civ-clone/web-renderer#1134):
  `civ1-unit:unit/free-railroad-move/human-by-hand` (`RuleIds.RAILROAD_BY_HAND_RULE`), a `FreeRailroadMove` rule,
  refuses everyone else, who pay a road move a step. A route being searched for is costed the same way: the path
  finder asks about a `RouteStep` (`simple-world-path`), which is never a move by hand, so a GoTo's route is planned
  at what it will cost to follow (civ-clone/web-renderer#1627). A unit left to explore or to work the land by itself,
  orders v474.05 doesn't have, isn't moved by hand either, and pays as its route was costed. `civ1-enhanced`'s `railroads-for-everyone` takes this
  rule's place, on to start with.

## A city's builds

As in v474.05, a person's city chooses some of its builds for itself (civ-clone/web-renderer#1813). Each is a rule a
rule set can supersede by id, as `civ1-enhanced` does:

- `civ1-unit:city/created/first-build-defender` (`RuleIds.FIRST_BUILD_DEFENDER_RULE`), a `Created` rule. A new city
  starts on a Warrior, a Musketman with Gunpowder, or a Rifleman with Conscription (`CITY.C`), unless something has
  already given it a build. A computer player's city is left to its own choice, as v474.05's `find_slot` makes it.
- `civ1-unit:city/building-complete/repeat-unit` (`RuleIds.REPEAT_UNIT_RULE`), a `BuildingComplete` rule. A city that
  finishes a unit starts another of the same, whatever the unit is (`CITYMGT.C`), unless the city is on Auto or can no
  longer build it, or what's queued comes first. A computer player's city chooses again, as v474.05's `city_retarget`
  makes it.

A person is a player whose clients are not computer players' (`civ1-difficulty`'s `isHuman`).
