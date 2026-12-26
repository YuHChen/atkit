import { useEffect, useState } from "react";
import { CachedRawAnimationThrowdown } from "./api";
import { RawAnimationThrowdownApi, ApiResult } from "./api/types";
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
type Trait = (typeof TRAITS)[number];
const toTrait = (input: Json): Trait =>
  TRAITS.find((trait) => trait === toString(input)) ?? "unknown";
const toTraits = (json: Json): Trait[] => {
  let traits: Trait[] = [];

  handleJson(json, {
    primative: (primative) => traits.push(toTrait(primative)),
    array: (array) => {
      const transformedTraits = array.map((trait) => toTrait(trait));
      traits = traits.concat(transformedTraits);
    },
  });

  return traits;
};

const SKILL_MAPPING = {
  // common skills
  pierce: "jab",
  strike: "punch",
  armored: "sturdy",
  counter: "payback",
  weaken: "cripple",
  weakenall: "cripple all",
  poison: "gas",
  barrier: "shield",
  barrierall: "shield all",
  invigorate: "boost",
  outlast: "recover",
  rally: "cheer",
  rallyall: "cheer all",
  heal: "heal",
  healall: "heal all",
  leech: "leech",
  inspire: "motivate",
  shrapnel: "bomb",
  berserk: "crazed",
  hijack: "hijack",
  bodyguard: "bodyguard",
  enlarge: "enlarge",
  bunker: "bunker",
  burn: "burn",
  backslap: "backslap",
  enrage: "enrage",

  // hero only skills
  give: "give",
  giveall: "give all",
  globalhealth: "global health",
} as const;
type SkillKey = keyof typeof SKILL_MAPPING;
type SkillName = (typeof SKILL_MAPPING)[SkillKey] | "unknown";
interface Skill {
  name: SkillName;
  value: string;
  linkedSkill?: SkillName;
  modifier?: Trait | Show;
}
const isSkillKey = (key: string): key is SkillKey => key in SKILL_MAPPING;
const toSkill = (input: Json): Skill["name"] => {
  const key = toString(input);
  return isSkillKey(key) ? SKILL_MAPPING[key] : "unknown";
};
const toModifier = (input: Json): Skill["modifier"] => {
  const show = toShow(input);
  return show === "unknown" ? toTrait(input) : show;
};
const toSkills = (json: Json, type: CardType): Skill[] => {
  const skills: Skill[] = [];

  handleJson(json, {
    primative: (primative) =>
      skills.push({
        name: toSkill(toString(primative)),
        value: "unknown",
      }),
    array: (array) =>
      array.map((skill) =>
        handleJson(skill, {
          object: (skillObj) => {
            skills.push({
              name: toSkill(skillObj.id),
              value: type === "combo" ? "*" : toString(skillObj.x),
              linkedSkill: skillObj.s ? toSkill(skillObj.s) : undefined,
              modifier: skillObj.y ? toModifier(skillObj.y) : undefined,
            });
          },
        }),
      ),
  });

  return skills;
};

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
const toShow = (input: Json): Show => {
  const key = toString(input);
  return isShowKey(key) ? SHOW_MAPPING[key] : "unknown";
};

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
                const set = toCardSet(toString(card.set));
                const type = toCardType(toString(card.card_type), set);

                transformed.set(id, {
                  // primary props (card face)
                  name: toString(card.name),
                  rarity: toRarity(toString(card.rarity)),
                  traits: card.trait ? toTraits(card.trait) : undefined,

                  attack: card.attack ? toString(card.attack) : undefined,
                  health: card.health ? toString(card.health) : undefined,

                  skills: card.skill ? toSkills(card.skill, type) : undefined,

                  // secondary props (additional details)
                  type,
                  show: toShow(card.type),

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
