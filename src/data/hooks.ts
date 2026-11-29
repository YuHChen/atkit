import { useEffect, useState } from "react";
import { CachedAnimationThrowdown } from "./api";
import { AnimationThrowdownApi, ApiResult } from "./api/types";
import { handleJson } from "./jsonUtils";
import { Json } from "./types";

const toString = (json: Json): string => new String(json).toString();

const CARD_TYPE_MAPPING: Record<string, CardType> = { final_form: "power" };
const CARD_TYPES = ["character", "object", "power", "unknown"] as const;
type CardType = (typeof CARD_TYPES)[number];
const toCardType = (input: string): CardType => {
  return (
    CARD_TYPES.find((cardType): cardType is CardType => cardType === input) ??
    CARD_TYPE_MAPPING[input] ??
    "unknown"
  );
};

export interface Card {
  // primary props (card face)
  name: string;

  // secondary props (additional details)
  type: CardType;

  // meta props
  id: string;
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

                transformed.set(id, {
                  name: toString(card.name),
                  type: toCardType(new String(card.card_type).toString()),
                  id,
                } satisfies Card);
              },
            }),
          ),
      }),
  });

  return transformed;
};

const useCardsIndex = (
  animationThrowdownApi: AnimationThrowdownApi = CachedAnimationThrowdown,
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
  animationThrowdownApi: AnimationThrowdownApi = CachedAnimationThrowdown,
): Card[] | undefined => {
  const index = useCardsIndex(animationThrowdownApi);

  return index ? [...index.values()] : undefined;
};

export interface Combo {
  // primary props (combo face)
  name: string;

  // secondary props (additional details)
  recipes: Recipe[];

  // meta props
  id: string;
}

export interface Recipe {
  first: Card["id"];
  second: Card["id"];
}

export type CombosIndex = Map<Combo["id"], Combo>;

const transformCombosResultToCombosIndex =
  (cardsIndex: CardsIndex) =>
  (result: ApiResult): CombosIndex => {
    console.debug(`cardsIndex: ${JSON.stringify(cardsIndex.values())}`);
    console.debug(`result: ${JSON.stringify(result)}`);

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

              const [first, second] = recipe.split("~");
              combo.recipes.push({
                first,
                second,
              });

              transformed.set(id, combo);
            },
          });
        }
      },
    });

    console.debug(`transformed: ${JSON.stringify(transformed.values())}`);

    return transformed;
  };

const useCombosIndex = (
  animationThrowdownApi: AnimationThrowdownApi = CachedAnimationThrowdown,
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
  animationThrowdownApi: AnimationThrowdownApi = CachedAnimationThrowdown,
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
