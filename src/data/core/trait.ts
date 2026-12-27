import { handleJson, toString } from "../jsonUtils";
import { Json, JsonObject } from "../types";

const TRAITS = [
  "food",
  "vehicle",
  "drunk",
  "educated",
  "hyper",
  "rich",
  "athletic",
  "artistic",
  "armed",
  "disguised",
  "fighter",
  "musical",
  "animal",
  "toy",
  "unknown",
] as const;

export type Trait = (typeof TRAITS)[number];

export const parseTraitJson = (input: Json): Trait =>
  TRAITS.find((trait) => trait === toString(input)) ?? "unknown";

export const parseTraits = (card: JsonObject): Trait[] | undefined => {
  if (!card.trait) {
    return undefined;
  }

  let traits: Trait[] = [];

  handleJson(card.trait, {
    primative: (primative) => traits.push(parseTraitJson(primative)),
    array: (array) => {
      const transformedTraits = array.map((trait) => parseTraitJson(trait));
      traits = traits.concat(transformedTraits);
    },
  });

  return traits;
};
