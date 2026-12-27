import { useEffect, useState } from "react";
import { CachedRawAnimationThrowdown } from "./api";
import { ApiResult, RawAnimationThrowdownApi } from "./api/types";
import { Card, CardsIndex, parseCard } from "./core/card";
import { Combo, ComboParser, CombosIndex } from "./core/combo";
import { handleJson } from "./jsonUtils";

const transformCardsResultsToCardsIndex = (result: ApiResult): CardsIndex => {
  const transformed: CardsIndex = new Map();

  handleJson(result ?? {}, {
    object: (obj) =>
      handleJson(Object.values(obj), {
        array: (cardData) =>
          cardData.forEach((cardDatum) =>
            handleJson(cardDatum, {
              object: (card) => {
                const parsedCard = parseCard(card);
                transformed.set(parsedCard.id, parsedCard);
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

const transformCombosResultToCombosIndex =
  (cardsIndex: CardsIndex) =>
  (result: ApiResult): CombosIndex => {
    const parser: ComboParser = new ComboParser(cardsIndex);
    const transformed: CombosIndex = new Map();

    handleJson(result ?? {}, {
      object: (obj) => {
        for (const [recipe, combo] of Object.entries(obj)) {
          handleJson(combo, {
            primative: (rawId) => {
              parser.addRecipe(
                transformed.getOrInsertComputed(parser.id(rawId), (key) =>
                  parser.create(key),
                ),
                recipe,
              );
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
