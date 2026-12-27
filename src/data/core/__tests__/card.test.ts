import { parseCard } from "../card";

describe("card", () => {
  describe("parseCard", () => {
    test("returns defaults given empty card", () => {
      expect(parseCard({})).toEqual({
        name: "undefined",
        rarity: "unknown",
        traits: undefined,

        attack: undefined,
        health: undefined,

        skills: undefined,

        type: "unknown",
        show: "unknown",

        id: "undefined",
        set: {
          id: "undefined",
          desc: undefined,
        },

        character: undefined,

        comboId: undefined,

        commander: undefined,
        defenseId: undefined,

        linkedId: undefined,
        hidden: undefined,
      });
    });

    test("returns card given minimal card", () => {
      expect(
        parseCard({
          name: "test",
          rarity: "1",

          card_type: "character",
          type: "1",

          id: "1",
          set: "1",
        }),
      ).toEqual({
        name: "test",
        rarity: "common",
        traits: undefined,

        attack: undefined,
        health: undefined,

        skills: undefined,

        type: "character",
        show: "family guy",

        id: "1",
        set: {
          id: "1",
          desc: "characters and objects",
        },

        character: undefined,

        comboId: undefined,

        commander: undefined,
        defenseId: undefined,

        linkedId: undefined,
        hidden: undefined,
      });
    });

    test("returns card given maximal character card", () => {
      expect(
        parseCard({
          name: "test",
          rarity: "2",
          trait: ["animal", "xyz"],

          attack: "56",
          health: "78",

          skill: [
            {
              id: "abc",
              x: "99",
              s: "berserk",
              y: "animal",
            },
            {
              id: "def",
              x: "999",
              s: "counter",
              y: "1",
            },
          ],

          card_type: "character",
          type: "1",

          id: "1",
          set: "1",
        }),
      ).toEqual({
        name: "test",
        rarity: "rare",
        traits: ["animal", "unknown"],

        attack: "56",
        health: "78",

        skills: [
          {
            name: "unknown",
            value: "99",
            linkedSkill: "crazed",
            modifier: "animal",
          },
          {
            name: "unknown",
            value: "999",
            linkedSkill: "payback",
            modifier: "family guy",
          },
        ],

        type: "character",
        show: "family guy",

        id: "1",
        set: {
          id: "1",
          desc: "characters and objects",
        },

        character: undefined,

        comboId: undefined,

        commander: undefined,
        defenseId: undefined,

        linkedId: undefined,
        hidden: undefined,
      });
    });

    test("returns card given maximal combo card", () => {
      expect(
        parseCard({
          name: "test",
          rarity: "2",
          trait: ["animal", "vehicle"],

          attack: "99",
          health: "999",

          skill: [
            {
              id: "armored",
              x: "10",
            },
            {
              id: "barrier",
              x: "5",
            },
          ],

          card_type: "combo",
          type: "1",

          id: "1",
          set: "1001",
        }),
      ).toEqual({
        name: "test",
        rarity: "rare",
        traits: ["animal", "vehicle"],

        attack: "99",
        health: "999",

        skills: [
          {
            name: "sturdy",
            value: "*",
            linkedSkill: undefined,
            modifier: undefined,
          },
          {
            name: "shield",
            value: "*",
            linkedSkill: undefined,
            modifier: undefined,
          },
        ],

        type: "combo",
        show: "family guy",

        id: "1",
        set: {
          id: "1001",
          desc: "combos",
        },

        character: undefined,

        comboId: undefined,

        commander: undefined,
        defenseId: undefined,

        linkedId: undefined,
        hidden: undefined,
      });
    });
  });
});
