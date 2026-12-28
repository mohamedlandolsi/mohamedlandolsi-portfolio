import { createCards } from "./models/cards";
import { createCity } from "./models/city";
import { createGrades } from "./models/grades";
import { createPins } from "./models/pins";
import { createRadar } from "./models/radar";
import { createSieve } from "./models/sieve";
import { createStack } from "./models/stack";
import type { Model, ModelSpec } from "./types";

// The way into everything that needs three.js. It is only ever loaded with `import()`, after the page
// (see components/Model/loader.ts), so no page carries it in its first load.

export { Stage } from "./stage";
export type { View } from "./view";

export function createModel(spec: ModelSpec): Model {
  switch (spec.kind) {
    case "sieve":
      return createSieve(spec.data);
    case "radar":
      return createRadar(spec.data);
    case "stack":
      return createStack();
    case "cards":
      return createCards(spec.data);
    case "grades":
      return createGrades(spec.data);
    case "pins":
      return createPins(spec.data);
    case "city":
      return createCity(spec.data);
  }
}
