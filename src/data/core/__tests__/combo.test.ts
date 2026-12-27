import { Combo, ComboParser } from "../combo";

describe("combo", () => {
  describe("ComboParser", () => {
    const parser = new ComboParser(
      new Map([
        [
          "1",
          {
            name: "test 1",
            rarity: "common",

            type: "character",
            show: "american dad",

            id: "1",
            set: {
              id: "test",
              desc: "test set",
            },
          },
        ],
        [
          "2",
          {
            name: "test 2",
            rarity: "common",

            type: "object",
            show: "american dad",

            id: "2",
            set: {
              id: "test",
              desc: "test set",
            },
          },
        ],
        [
          "3",
          {
            name: "test 3",
            rarity: "common",

            type: "combo",
            show: "american dad",

            id: "3",
            set: {
              id: "test",
              desc: "test set",
            },
          },
        ],
      ]),
    );

    describe("id", () => {
      test("returns empty given empty", () => {
        expect(parser.id("")).toEqual("");
      });

      test("returns id given valid id", () => {
        expect(parser.id("1")).toEqual("1");
        expect(parser.id("1|")).toEqual("1");
      });
    });

    describe("create", () => {
      test("returns default combo given id does not exist", () => {
        expect(parser.create("does not exist")).toEqual({
          name: "unknown",
          traits: undefined,

          skills: undefined,

          type: "unknown",
          show: "unknown",

          recipes: [],

          id: "does not exist",
          set: {
            id: "unknown",
            desc: "unknown",
          },
        });
      });

      test("returns combo given id exists", () => {
        expect(parser.create("3")).toEqual({
          name: "test 3",
          traits: undefined,

          skills: undefined,

          type: "combo",
          show: "american dad",

          recipes: [],

          id: "3",
          set: {
            id: "test",
            desc: "test set",
          },
        });
      });
    });

    describe("addRecipe", () => {
      test("does not add recipe given invalid recipe", () => {
        const combo: Combo = {
          name: "test",

          type: "combo",
          show: "american dad",

          recipes: [],

          id: "test",
          set: {
            id: "test",
            desc: "test set",
          },
        };
        parser.addRecipe(combo, "1~1");
        expect(combo.recipes).toHaveLength(0);
      });

      test("adds recipe given valid recipe", () => {
        const combo: Combo = {
          name: "test",

          type: "combo",
          show: "american dad",

          recipes: [],

          id: "test",
          set: {
            id: "test",
            desc: "test set",
          },
        };
        parser.addRecipe(combo, "1~2");
        expect(combo.recipes).toContainEqual({
          character: {
            name: "test 1",
            rarity: "common",
            id: "1",
          },
          object: {
            name: "test 2",
            rarity: "common",
            id: "2",
          },
        });
      });
    });
  });
});
