import { parseCardType } from "../cardType";

describe("card type", () => {
  describe("parseCardType", () => {
    test("returns `unknown` given no type", () => {
      expect(parseCardType({}, { id: "test", desc: "test" })).toEqual(
        "unknown",
      );
    });

    test("returns `unknown` given unsupported rarity", () => {
      expect(
        parseCardType({ card_type: "test" }, { id: "test", desc: "test" }),
      ).toEqual("unknown");
    });

    test("returns type given supported set", () => {
      expect(
        parseCardType({ card_type: "test" }, { id: "1001", desc: "combos" }),
      ).toEqual("combo");
    });

    test("returns type given supported type", () => {
      expect(
        parseCardType(
          { card_type: "final_form" },
          { id: "3001", desc: "power cards" },
        ),
      ).toEqual("power");
    });
  });
});
