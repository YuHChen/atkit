import { toString } from "../jsonUtils";
import { JsonObject } from "../types";
import { CardSet } from "./cardSet";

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

export type CardType = (typeof CARD_TYPE_MAPPING)[CardTypeKey] | "unknown";

const isCardTypeKey = (key: string): key is CardTypeKey =>
  key in CARD_TYPE_MAPPING;

export const parseCardType = (card: JsonObject, set: CardSet): CardType => {
  const val = toString(card.card_type);
  if (isCardTypeKey(set.desc)) {
    return CARD_TYPE_MAPPING[set.desc];
  } else if (isCardTypeKey(val)) {
    return CARD_TYPE_MAPPING[val];
  } else {
    return "unknown";
  }
};
