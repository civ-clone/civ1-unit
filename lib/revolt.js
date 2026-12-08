"use strict";
var __classPrivateFieldSet = (this && this.__classPrivateFieldSet) || function (receiver, state, value, kind, f) {
    if (kind === "m") throw new TypeError("Private method is not writable");
    if (kind === "a" && !f) throw new TypeError("Private accessor was defined without a setter");
    if (typeof state === "function" ? receiver !== state || !f : !state.has(receiver)) throw new TypeError("Cannot write private member to an object whose class did not declare it");
    return (kind === "a" ? f.call(receiver, value) : f ? f.value = value : state.set(receiver, value)), value;
};
var __classPrivateFieldGet = (this && this.__classPrivateFieldGet) || function (receiver, state, kind, f) {
    if (kind === "a" && !f) throw new TypeError("Private accessor was defined without a getter");
    if (typeof state === "function" ? receiver !== state || !f : !state.has(receiver)) throw new TypeError("Cannot read private member from an object whose class did not declare it");
    return kind === "m" ? f : kind === "a" ? f.call(receiver) : f ? f.value : state.get(receiver);
};
var _Revolt_admired, _Revolt_city;
Object.defineProperty(exports, "__esModule", { value: true });
exports.isRevolt = exports.Revolt = void 0;
const InciteRevolt_1 = require("@civ-clone/base-unit-action-incite-revolt/InciteRevolt");
/**
 * The cause of a capture when a city goes over to another player of its own accord: `city` to the owner of `admired`,
 *  the city whose prosperity its residents admire (civ-clone/web-renderer#123). v474.05 sends such a city through
 *  `city_revolt` (`DIPLOMAT.C`), as it does one a Diplomat incites, so the `Captured` rules treat the two alike
 *  (`isRevolt`).
 */
class Revolt {
    constructor(city, admired) {
        _Revolt_admired.set(this, void 0);
        _Revolt_city.set(this, void 0);
        __classPrivateFieldSet(this, _Revolt_admired, admired, "f");
        __classPrivateFieldSet(this, _Revolt_city, city, "f");
    }
    admired() {
        return __classPrivateFieldGet(this, _Revolt_admired, "f");
    }
    city() {
        return __classPrivateFieldGet(this, _Revolt_city, "f");
    }
}
exports.Revolt = Revolt;
_Revolt_admired = new WeakMap(), _Revolt_city = new WeakMap();
/**
 * Whether a capture's `cause` is a revolt, incited by a Diplomat (`InciteRevolt`, `SubvertCity`) or the city's own
 *  (`Revolt`), rather than a conquest: v474.05's `capunit(a, b, c)` with `c` set (`CAPTURE.C`).
 */
const isRevolt = (cause) => cause instanceof InciteRevolt_1.default || cause instanceof Revolt;
exports.isRevolt = isRevolt;
exports.default = exports.isRevolt;
//# sourceMappingURL=revolt.js.map