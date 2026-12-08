import City from '@civ-clone/core-city/City';
import InciteRevolt from '@civ-clone/base-unit-action-incite-revolt/InciteRevolt';

/**
 * The cause of a capture when a city goes over to another player of its own accord: `city` to the owner of `admired`,
 *  the city whose prosperity its residents admire (civ-clone/web-renderer#123). v474.05 sends such a city through
 *  `city_revolt` (`DIPLOMAT.C`), as it does one a Diplomat incites, so the `Captured` rules treat the two alike
 *  (`isRevolt`).
 */
export class Revolt {
  #admired: City;
  #city: City;

  constructor(city: City, admired: City) {
    this.#admired = admired;
    this.#city = city;
  }

  admired(): City {
    return this.#admired;
  }

  city(): City {
    return this.#city;
  }
}

/**
 * Whether a capture's `cause` is a revolt, incited by a Diplomat (`InciteRevolt`, `SubvertCity`) or the city's own
 *  (`Revolt`), rather than a conquest: v474.05's `capunit(a, b, c)` with `c` set (`CAPTURE.C`).
 */
export const isRevolt = (cause: unknown): boolean =>
  cause instanceof InciteRevolt || cause instanceof Revolt;

export default isRevolt;
