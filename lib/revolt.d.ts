import City from '@civ-clone/core-city/City';
/**
 * The cause of a capture when a city goes over to another player of its own accord: `city` to the owner of `admired`,
 *  the city whose prosperity its residents admire (civ-clone/web-renderer#123). v474.05 sends such a city through
 *  `city_revolt` (`DIPLOMAT.C`), as it does one a Diplomat incites, so the `Captured` rules treat the two alike
 *  (`isRevolt`).
 */
export declare class Revolt {
  #private;
  constructor(city: City, admired: City);
  admired(): City;
  city(): City;
}
/**
 * Whether a capture's `cause` is a revolt, incited by a Diplomat (`InciteRevolt`, `SubvertCity`) or the city's own
 *  (`Revolt`), rather than a conquest: v474.05's `capunit(a, b, c)` with `c` set (`CAPTURE.C`).
 */
export declare const isRevolt: (cause: unknown) => boolean;
export default isRevolt;
