import { handleJson, Handlers, toString } from "../jsonUtils";
import { Json, JsonObject } from "../types";
import { CardType } from "./cardType";
import { parseShowJson, Show } from "./show";
import { parseTraitJson, Trait } from "./trait";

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

export interface Skill {
  name: SkillName;
  value: string;
  linkedSkill?: SkillName;
  modifier?: Trait | Show;
}

const isSkillKey = (key: string): key is SkillKey => key in SKILL_MAPPING;

const parseSkillJson = (input: Json): Skill["name"] => {
  const val = toString(input);
  return isSkillKey(val) ? SKILL_MAPPING[val] : "unknown";
};

const parseModifierJson = (input: Json): Skill["modifier"] => {
  const show = parseShowJson(input);
  return show === "unknown" ? parseTraitJson(input) : show;
};

export const parseSkills = (
  card: JsonObject,
  type: CardType,
): Skill[] | undefined => {
  if (!card.skill) {
    return undefined;
  }

  const skills: Skill[] = [];

  const handlePrimative: Handlers["primative"] = (
    primative: Parameters<Handlers["primative"]>[0],
  ) => {
    skills.push({
      name: parseSkillJson(toString(primative)),
      value: "unknown",
    });
  };

  const handleObject: Handlers["object"] = (
    skillObj: Parameters<Handlers["object"]>[0],
  ) => {
    skills.push({
      name: parseSkillJson(skillObj.id),
      value: type === "combo" ? "*" : toString(skillObj.x),
      linkedSkill: skillObj.s ? parseSkillJson(skillObj.s) : undefined,
      modifier: skillObj.y ? parseModifierJson(skillObj.y) : undefined,
    });
  };

  handleJson(card.skill, {
    array: (array) =>
      array.map((skill) =>
        handleJson(skill, {
          object: handleObject,
          primative: handlePrimative,
        }),
      ),
    object: handleObject,
    primative: handlePrimative,
  });

  return skills;
};
