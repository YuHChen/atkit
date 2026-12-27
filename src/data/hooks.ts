import { useEffect, useState } from "react";
import { CachedRawAnimationThrowdown } from "./api";
import { ApiResult, RawAnimationThrowdownApi } from "./api/types";
import { CardSet, parseCardSet } from "./core/cardSet";
import { CardType, parseCardType } from "./core/cardType";
import { parseRarity, Rarity } from "./core/rarity";
import { parseShow, Show } from "./core/show";
import { parseSkills, Skill } from "./core/skill";
import { parseTraits, Trait } from "./core/trait";
import { handleJson, toString } from "./jsonUtils";

export interface Card {
  // primary props (card face)
  name: string;
  rarity: Rarity;
  traits?: Trait[];

  attack?: string;
  health?: string;

  skills?: Skill[];

  // secondary props (additional details)
  type: CardType;
  show: Show;

  // meta props
  id: string;
  set: CardSet;

  character?: string;

  comboId?: string;

  commander?: string;
  defenseId?: string;

  linkedId?: string;
  hidden?: string;
}

export type CardsIndex = Map<Card["id"], Card>;

const transformCardsResultsToCardsIndex = (result: ApiResult): CardsIndex => {
  const transformed: CardsIndex = new Map();

  handleJson(result ?? {}, {
    object: (obj) =>
      handleJson(Object.values(obj), {
        array: (cardData) =>
          cardData.forEach((cardDatum) =>
            handleJson(cardDatum, {
              object: (card) => {
                const id = toString(card.id);
                const set = parseCardSet(card);
                const type = parseCardType(card, set);

                transformed.set(id, {
                  // primary props (card face)
                  name: toString(card.name),
                  rarity: parseRarity(card),
                  traits: parseTraits(card),

                  attack: card.attack ? toString(card.attack) : undefined,
                  health: card.health ? toString(card.health) : undefined,

                  skills: parseSkills(card, type),

                  // secondary props (additional details)
                  type,
                  show: parseShow(card),

                  // meta props
                  id,
                  set,

                  character: card.character
                    ? toString(card.character)
                    : undefined,

                  comboId: card.combo_card_id
                    ? toString(card.combo_card_id)
                    : undefined,

                  commander: card.commander
                    ? toString(card.commander)
                    : undefined,
                  defenseId: card.defense_card_id
                    ? toString(card.defense_card_id)
                    : undefined,

                  linkedId: card.linked_card_id
                    ? toString(card.linked_card_id)
                    : undefined,
                  hidden: card.hidden ? toString(card.hidden) : undefined,
                } satisfies Card);
              },
            }),
          ),
      }),
  });

  return transformed;
};

const useCardsIndex = (
  animationThrowdownApi: RawAnimationThrowdownApi = CachedRawAnimationThrowdown,
): CardsIndex | undefined => {
  const [data, setData] = useState<CardsIndex | undefined>(undefined);

  useEffect(() => {
    if (!data) {
      animationThrowdownApi
        .fetchCardsData()
        .then(transformCardsResultsToCardsIndex)
        .then(setData)
        .catch(console.log);
    }
  }, [animationThrowdownApi, data]);

  return data;
};

const useCardsData = (
  animationThrowdownApi: RawAnimationThrowdownApi = CachedRawAnimationThrowdown,
): Card[] | undefined => {
  const index = useCardsIndex(animationThrowdownApi);

  return index ? [...index.values()] : undefined;
};

const RECIPE_INGREDIENT_KEYS = [
  "name",
  "rarity",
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
const toRecipeIngredient = (card: Card): RecipeIngredient =>
  pick(card, RECIPE_INGREDIENT_KEYS);

export interface Recipe {
  character: RecipeIngredient;
  object: RecipeIngredient;
}

export interface Combo {
  // primary props (combo face)
  name: string;

  // secondary props (additional details)
  recipes: Recipe[];

  // meta props
  id: string;
}

export type CombosIndex = Map<Combo["id"], Combo>;

const transformCombosResultToCombosIndex =
  (cardsIndex: CardsIndex) =>
  (result: ApiResult): CombosIndex => {
    const transformed: CombosIndex = new Map();

    handleJson(result ?? {}, {
      object: (obj) => {
        for (const [recipe, combo] of Object.entries(obj)) {
          handleJson(combo, {
            primative: (rawId) => {
              const id = toString(rawId).replace("|", "");

              const combo = transformed.getOrInsertComputed(id, (key) => ({
                name: cardsIndex.get(key)?.name ?? "unknown",
                recipes: [],
                id: key,
              }));

              const [first, second] = recipe
                .split("~")
                .map((key) => cardsIndex.get(key));

              if (first && second) {
                if (first.type === "character" && second.type === "object") {
                  combo.recipes.push({
                    character: toRecipeIngredient(first),
                    object: toRecipeIngredient(second),
                  });
                } else if (
                  second.type === "character" &&
                  first.type === "object"
                ) {
                  combo.recipes.push({
                    character: toRecipeIngredient(second),
                    object: toRecipeIngredient(first),
                  });
                }
              }

              transformed.set(id, combo);
            },
          });
        }
      },
    });

    return transformed;
  };

const useCombosIndex = (
  animationThrowdownApi: RawAnimationThrowdownApi = CachedRawAnimationThrowdown,
): CombosIndex | undefined => {
  const cardsIndex = useCardsIndex(animationThrowdownApi);

  const [data, setData] = useState<CombosIndex | undefined>(undefined);

  useEffect(() => {
    if (!data && cardsIndex) {
      animationThrowdownApi
        .fetchCombosData()
        .then(transformCombosResultToCombosIndex(cardsIndex))
        .then(setData)
        .catch(console.log);
    }
  }, [animationThrowdownApi, cardsIndex, data]);

  return data;
};

const useCombosData = (
  animationThrowdownApi: RawAnimationThrowdownApi = CachedRawAnimationThrowdown,
): Combo[] | undefined => {
  const index = useCombosIndex(animationThrowdownApi);

  return index ? [...index.values()] : undefined;
};

export interface Hooks {
  useCardsData: typeof useCardsData;
  useCombosData: typeof useCombosData;
}

export const HOOKS: Hooks = {
  useCardsData,
  useCombosData,
};
