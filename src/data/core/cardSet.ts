import { toString } from "../jsonUtils";
import { JsonObject } from "../types";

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

export const parseCardSet = (card: JsonObject): CardSet => {
  const val = toString(card.set);
  return {
    id: val,
    desc: SET_DESCS[val],
  };
};
