import { parseRarity } from "../rarity";

describe("rarity", () => {
  describe("parseRarity", () => {
    test("returns `unknown` given no rarity", () => {
      expect(parseRarity({})).toEqual("unknown");
    });

    test("returns `unknown` given unsupported rarity", () => {
      expect(parseRarity({ rarity: "test" })).toEqual("unknown");
    });

    test("returns rarity given supported rarity", () => {
      expect(parseRarity({ rarity: "1" })).toEqual("common");
    });
  });
});
