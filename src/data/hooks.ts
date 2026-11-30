import { useEffect, useState } from "react";
import { CachedAnimationThrowdown } from "./api";
import { AnimationThrowdownApi, ApiResult } from "./api/types";
import { handleJson } from "./jsonUtils";
import { Json } from "./types";

const toString = (json: Json): string => new String(json).toString();

const RARITY_MAPPING = {
  "1": "common",
  "2": "rare",
  "3": "epic",
  "4": "legendary",
  "5": "mythic",
} as const;
type RarityKey = keyof typeof RARITY_MAPPING;
type Rarity = (typeof RARITY_MAPPING)[RarityKey] | "unknown";
const isRarityKey = (key: string): key is RarityKey => key in RARITY_MAPPING;
const toRarity = (input: string): Rarity =>
  isRarityKey(input) ? RARITY_MAPPING[input] : "unknown";

const CARD_TYPE_MAPPING = {
  character: "character",
  object: "object",
  final_form: "power",

  // set based overloads
  combos: "combo",
  heroes: "hero",
  "defense cards": "defense",
  "giggity watts": "giggitywatts",
  hidden: "hidden",
} as const;
type CardTypeKey = keyof typeof CARD_TYPE_MAPPING;
type CardType = (typeof CARD_TYPE_MAPPING)[CardTypeKey] | "unknown";
const isCardTypeKey = (key: string): key is CardTypeKey =>
  key in CARD_TYPE_MAPPING;
const toCardType = (input: string, set: CardSet): CardType => {
  if (isCardTypeKey(set.desc)) {
    return CARD_TYPE_MAPPING[set.desc];
  } else if (isCardTypeKey(input)) {
    return CARD_TYPE_MAPPING[input];
  } else {
    return "unknown";
  }
};

const SHOW_MAPPING = {
  "1": "family guy",
  "2": "american dad",
  "3": "bob's burgers",
  "4": "king of the hill",
  "5": "futurama",
  "6": "animation throwdown",
  "7": "archer",
} as const;
type ShowKey = keyof typeof SHOW_MAPPING;
type Show = (typeof SHOW_MAPPING)[ShowKey] | "unknown";
const isShowKey = (key: string): key is ShowKey => key in SHOW_MAPPING;
const toShow = (input: string): Show =>
  isShowKey(input) ? SHOW_MAPPING[input] : "unknown";

export interface CardSet {
  id: string;
  desc: string;
}
const SET_DESCS: Record<string, string> = {
  "1": "characters and objects",
  "2": "characters and objects",
  "3": "characters and objects",

  "1001": "combos",
  "1002": "combos",

  "3001": "power cards",
  "3002": "power cards",
  "3004": "power cards",

  "5000": "heroes",
  "6000": "defense cards",

  "7000": "non-premium mythic characters",
  "7001": "premium mythic characters",
  "7002": "mythic objects",
  "7003": "mythic objects",

  "9000": "giggity watts",
  "9999": "hidden",
};
const toCardSet = (input: string): CardSet => ({
  id: input,
  desc: SET_DESCS[input],
});

export interface Card {
  name: string;
  rarity: Rarity;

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
                const set = toCardSet(new String(card.set).toString());

                transformed.set(id, {
                  // primary props (card face)
                  name: toString(card.name),
                  rarity: toRarity(new String(card.rarity).toString()),

                  // secondary props (additional details)
                  type: toCardType(new String(card.card_type).toString(), set),
                  show: toShow(new String(card.type).toString()),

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

export interface Recipe {
  first: Card["id"];
  second: Card["id"];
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
