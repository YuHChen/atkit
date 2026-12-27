import { Handlers, toString } from "../jsonUtils";
import { Card, CardsIndex } from "./card";
import { parseRecipe, Recipe } from "./recipe";

export interface Combo extends Pick<
  Card,
  // primary props (combo face)
  | "name"
  | "traits"

  // (to avoid formatter removing new line above)
  | "skills"

  // secondary props (additional details)
  | "type"
  | "show"

  // meta props
  | "id"
  | "set"
> {
  // combo specific primary props (combo face)
  // N/A

  // combo specific secondary props (additional details)
  recipes: Recipe[];

  // combo specific meta props
  // N/A
}

export class ComboParser {
  constructor(private readonly cardsIndex: CardsIndex) {}

  public id(rawId: Parameters<Handlers["primative"]>[0]): Combo["id"] {
    return toString(rawId).replace("|", "");
  }

  public create(id: string): Combo {
    const combo = this.cardsIndex.get(id);

    return {
      // primary props (combo face)
      name: combo?.name ?? "unknown",
      traits: combo?.traits,

      skills: combo?.skills,

      // combo specific primary props (combo face)
      // N/A

      // secondary props (additional details)
      type: combo?.type ?? "unknown",
      show: combo?.show ?? "unknown",

      // combo specific secondary props (additional details)
      recipes: [],

      // meta props
      id,
      set: combo?.set ?? {
        id: "unknown",
        desc: "unknown",
      },

      // combo specific meta props
      // N/A
    };
  }

  public addRecipe(combo: Combo, recipe: string): void {
    const parsedRecipe = parseRecipe(recipe, this.cardsIndex);
    if (parsedRecipe) {
      combo.recipes.push(parsedRecipe);
    }
  }
}

export type CombosIndex = Map<Combo["id"], Combo>;
