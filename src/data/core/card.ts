import { toString } from "../jsonUtils";
import { JsonObject } from "../types";
import { CardSet, parseCardSet } from "./cardSet";
import { CardType, parseCardType } from "./cardType";
import { parseRarity, Rarity } from "./rarity";
import { parseShow, Show } from "./show";
import { parseSkills, Skill } from "./skill";
import { parseTraits, Trait } from "./trait";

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

const parseOptionalString = (
  card: JsonObject,
  key: keyof JsonObject,
): string | undefined => {
  return card[key] ? toString(card[key]) : undefined;
};

export const parseCard = (card: JsonObject): Card => {
  const id = toString(card.id);
  const set = parseCardSet(card);
  const type = parseCardType(card, set);

  return {
    // primary props (card face)
    name: toString(card.name),
    rarity: parseRarity(card),
    traits: parseTraits(card),

    attack: parseOptionalString(card, "attack"),
    health: parseOptionalString(card, "health"),

    skills: parseSkills(card, type),

    // secondary props (additional details)
    type,
    show: parseShow(card),

    // meta props
    id,
    set,

    character: parseOptionalString(card, "character"),

    comboId: parseOptionalString(card, "combo_card_id"),

    commander: parseOptionalString(card, "commander"),
    defenseId: parseOptionalString(card, "defense_card_id"),

    linkedId: parseOptionalString(card, "linked_card_id"),
    hidden: parseOptionalString(card, "hidden"),
  };
};

export type CardsIndex = Map<Card["id"], Card>;
