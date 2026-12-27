import { toString } from "../jsonUtils";
import { JsonObject } from "../types";

const RARITY_MAPPING = {
  "1": "common",
  "2": "rare",
  "3": "epic",
  "4": "legendary",
  "5": "mythic",
} as const;

type RarityKey = keyof typeof RARITY_MAPPING;

export type Rarity = (typeof RARITY_MAPPING)[RarityKey] | "unknown";

const isRarityKey = (key: string): key is RarityKey => key in RARITY_MAPPING;

export const parseRarity = (card: JsonObject): Rarity => {
  const val = toString(card.rarity);
  return isRarityKey(val) ? RARITY_MAPPING[val] : "unknown";
};
