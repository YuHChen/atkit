import { Handlers, toString } from "../jsonUtils";
import { CardsIndex } from "./card";
import { parseRecipe, Recipe } from "./recipe";

export interface Combo {
  // primary props (combo face)
  name: string;

  // secondary props (additional details)
  recipes: Recipe[];

  // meta props
  id: string;
}

export class ComboParser {
  constructor(private readonly cardsIndex: CardsIndex) {}

  public id(rawId: Parameters<Handlers["primative"]>[0]): Combo["id"] {
    return toString(rawId).replace("|", "");
  }

  public create(id: string): Combo {
    return {
      name: this.cardsIndex.get(id)?.name ?? "unknown",
      recipes: [],
      id,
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
