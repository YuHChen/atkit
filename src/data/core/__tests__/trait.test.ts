import { parseTraits } from "../trait";

describe("trait", () => {
  describe("parseTraits", () => {
    test("returns undefined given no trait", () => {
      expect(parseTraits({})).toBeUndefined();
    });

    test("returns `unknown` given unsupported trait", () => {
      expect(
        parseTraits({
          trait: "test",
        }),
      ).toEqual(["unknown"]);
    });

    test("returns trait given supported trait", () => {
      expect(parseTraits({ trait: "animal" })).toEqual(["animal"]);
    });

    test("returns traits given mixed traits", () => {
      expect(
        parseTraits({
          trait: ["animal", "test"],
        }),
      ).toEqual(["animal", "unknown"]);
    });
  });
});
