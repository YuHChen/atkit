import { Card, CardsIndex } from "./card";

const RECIPE_INGREDIENT_KEYS = [
  "name",
  "rarity",
  "traits",
  "attack",
  "health",
  "skills",
  "id",
] as const;

type RecipeIngredientKey = (typeof RECIPE_INGREDIENT_KEYS)[number];

export type RecipeIngredient = Pick<Card, RecipeIngredientKey>;

const pick = <T extends object, K extends keyof T>(
  obj: T,
  keys: readonly K[],
): Pick<T, K> => {
  const keySet = new Set<PropertyKey>(keys);
  return Object.fromEntries(
    Object.entries(obj).filter(([key]) => keySet.has(key)),
  ) as Pick<T, K>;
};

const parseRecipeIngredient = (card: Card): RecipeIngredient =>
  pick(card, RECIPE_INGREDIENT_KEYS);

export interface Recipe {
  character: RecipeIngredient;
  object: RecipeIngredient;
}

export const parseRecipe = (
  recipe: string,
  cardsIndex: CardsIndex,
): Recipe | undefined => {
  const [first, second] = recipe.split("~").map((key) => cardsIndex.get(key));

  if (first && second) {
    if (first.type === "character" && second.type === "object") {
      return {
        character: parseRecipeIngredient(first),
        object: parseRecipeIngredient(second),
      };
    } else if (second.type === "character" && first.type === "object") {
      return {
        character: parseRecipeIngredient(second),
        object: parseRecipeIngredient(first),
      };
    }
  }
};
