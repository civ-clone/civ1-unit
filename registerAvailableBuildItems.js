"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const buildOrder_1 = require("./buildOrder");
const AvailableCityBuildItemsRegistry_1 = require("@civ-clone/core-city-build/AvailableCityBuildItemsRegistry");
AvailableCityBuildItemsRegistry_1.instance.register(...buildOrder_1.default);
//# sourceMappingURL=registerAvailableBuildItems.js.map