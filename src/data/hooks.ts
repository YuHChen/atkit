import { useEffect, useState } from "react";
import { CachedRawAnimationThrowdown, INSTANCE } from "./api";
import {
  AnimationThrowdownApi,
  ApiResult,
  RawAnimationThrowdownApi,
} from "./api/types";
import { CardsIndex } from "./core/card";
import { ComboParser, CombosIndex } from "./core/combo";
import { handleJson } from "./jsonUtils";

const useCardsIndex = (
  animationThrowdownApi: AnimationThrowdownApi = INSTANCE,
): CardsIndex | undefined => {
  const [data, setData] = useState<CardsIndex | undefined>(undefined);

  useEffect(() => {
    if (!data) {
      animationThrowdownApi
        .fetchCardsIndex()
        .catch((err) => {
          console.warn("Failed to fetch cards index, returning empty.", err);
          return CardsIndex.empty();
        })
        .then(setData)
        .catch(console.error);
    }
  }, [animationThrowdownApi, data]);

  return data;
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

const useComboCardsIndex = (
  animationThrowdownApi: AnimationThrowdownApi = INSTANCE,
  rawAnimationThrowdownApi: RawAnimationThrowdownApi = CachedRawAnimationThrowdown,
): CombosIndex | undefined => {
  const [data, setData] = useState<CombosIndex | undefined>(undefined);

  useEffect(() => {
    if (!data) {
      Promise.all([
        animationThrowdownApi.fetchComboCardsIndex().catch((err) => {
          console.warn(
            "Failed to fetch combo cards index, returning empty.",
            err,
          );
          return CardsIndex.empty();
        }),
        rawAnimationThrowdownApi.fetchCombosData(),
      ])
        .then(([comboCardsIndex, comboRecipes]) =>
          transformCombosResultToCombosIndex(comboCardsIndex)(comboRecipes),
        )
        .then(setData)
        .catch(console.log);
    }
  }, [animationThrowdownApi, rawAnimationThrowdownApi, data]);

  return data;
};

export interface Hooks {
  useCardsIndex: typeof useCardsIndex;
  useComboCardsIndex: typeof useComboCardsIndex;
}

export const HOOKS: Hooks = {
  useCardsIndex: useCardsIndex,
  useComboCardsIndex: useComboCardsIndex,
};
