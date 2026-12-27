import { toString } from "../jsonUtils";
import { Json, JsonObject } from "../types";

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

export type Show = (typeof SHOW_MAPPING)[ShowKey] | "unknown";

const isShowKey = (key: string): key is ShowKey => key in SHOW_MAPPING;

export const parseShowJson = (input: Json): Show => {
  const val = toString(input);
  return isShowKey(val) ? SHOW_MAPPING[val] : "unknown";
};

export const parseShow = (card: JsonObject): Show => {
  return parseShowJson(card.type);
};
