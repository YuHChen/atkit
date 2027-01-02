import { Card, CardsIndex, parseCard } from "../card";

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

  describe("CardsIndex", () => {
    const CHAR1: Card = {
      name: "char1",
      rarity: "common",

      type: "character",
      show: "american dad",

      id: "1",
      set: {
        id: "1",
        desc: "test set",
      },
    };
    const CHARACTERS = CardsIndex.empty().add(CHAR1);
    const OBJ2: Card = {
      name: "obj2",
      rarity: "common",

      type: "object",
      show: "american dad",

      id: "2",
      set: {
        id: "1",
        desc: "test set",
      },
    };
    const OBJECTS = CardsIndex.empty().add(OBJ2);

    describe("emptiness", () => {
      test("returns empty index", () => {
        expect(CardsIndex.empty().isEmpty()).toBeTruthy();
      });

      test("returns non-empty", () => {
        expect(CHARACTERS.isEmpty()).toBeFalsy();
      });
    });

    describe("merge", () => {
      test("returns empty index given no indicies", () => {
        expect(CardsIndex.merge().isEmpty()).toBeTruthy();
      });

      test("returns empty index given empty indicies", () => {
        expect(
          CardsIndex.merge(CardsIndex.empty(), CardsIndex.empty()).isEmpty(),
        ).toBeTruthy();
      });

      test("returns index given single index", () => {
        expect(CardsIndex.merge(CHARACTERS)).toBe(CHARACTERS);
      });

      test("returns merged index given indices", () => {
        const merged = CardsIndex.merge(CHARACTERS, OBJECTS);

        expect(merged.get("1")?.name).toEqual("char1");
        expect(merged.get("2")?.name).toEqual("obj2");
      });
    });

    describe("add", () => {
      test("stores card given card", () => {
        const index = CardsIndex.empty();
        expect(index.isEmpty()).toBeTruthy();
        index.add(CHAR1);
        expect(index.isEmpty()).toBeFalsy();
        expect(index.get("1")).toBeDefined();
      });
    });

    describe("get", () => {
      test("returns undefined if not present", () => {
        expect(CHARACTERS.get("does not exist")).toBeUndefined();
      });

      test("returns card if present", () => {
        expect(CHARACTERS.get("1")).toBeDefined();
      });
    });

    describe("values", () => {
      test("returns empty if empty", () => {
        expect(CardsIndex.empty().values().toArray()).toHaveLength(0);
      });

      test("returns values if non-empty", () => {
        expect(CHARACTERS.values().toArray()).toHaveLength(1);
      });
    });

    describe("filtering", () => {
      test("returns empty if no matches", () => {
        expect(CHARACTERS.filterByCardType("power").isEmpty()).toBeTruthy();
      });

      test("returns filtered results if there are matches", () => {
        const merged = CardsIndex.merge(CHARACTERS, OBJECTS);
        const filtered = merged.filterByCardType("character");
        expect(merged.values().toArray()).toHaveLength(2);
        expect(filtered.values().toArray()).toHaveLength(1);
        expect(filtered.get("1")?.name).toEqual("char1");
      });
    });

    describe("serialization", () => {
      test("handles round trip properly", () => {
        const merged = CardsIndex.merge(CHARACTERS, OBJECTS);
        const roundTrip = CardsIndex.deserialize(merged.serialize());

        expect(roundTrip.values().toArray()).toHaveLength(2);
        expect(roundTrip.get("1")?.name).toEqual("char1");
        expect(roundTrip.get("2")?.name).toEqual("obj2");
      });
    });
  });
});
