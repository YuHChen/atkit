import { CardsIndex } from "../card";
import { parseRecipe, Recipe } from "../recipe";

describe("recipe", () => {
  describe("parseRecipe", () => {
    const mockCardsIndex: CardsIndex = new Map([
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
    ]);

    test("returns undefined given empty recipe", () => {
      expect(parseRecipe("", mockCardsIndex)).toBeUndefined();
    });

    test("returns undefined given invalid recipe", () => {
      expect(parseRecipe("~", mockCardsIndex)).toBeUndefined();
      expect(parseRecipe("1", mockCardsIndex)).toBeUndefined();
      expect(parseRecipe("1~", mockCardsIndex)).toBeUndefined();
      expect(parseRecipe("~1", mockCardsIndex)).toBeUndefined();
      expect(parseRecipe("1~1", mockCardsIndex)).toBeUndefined();
      expect(parseRecipe("2~2", mockCardsIndex)).toBeUndefined();
      expect(parseRecipe("8~9", mockCardsIndex)).toBeUndefined();
    });

    test("returns recipe given valid recipe", () => {
      const expected: Recipe = {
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
      };

      expect(parseRecipe("1~2", mockCardsIndex)).toEqual(expected);
      expect(parseRecipe("2~1", mockCardsIndex)).toEqual(expected);
    });
  });
});
