import { parseCardSet } from "../cardSet";

describe("card set", () => {
  describe("parseCardSet", () => {
    test("returns card set with undefined given no set", () => {
      expect(parseCardSet({})).toEqual({ id: "undefined", desc: undefined });
    });

    test("returns card set with undefined description given unsupported set", () => {
      expect(parseCardSet({ set: "test" })).toEqual({
        id: "test",
        desc: undefined,
      });
    });

    test("returns card set given supported set", () => {
      expect(parseCardSet({ set: "1" })).toEqual({
        id: "1",
        desc: "characters and objects",
      });
    });
  });
});
