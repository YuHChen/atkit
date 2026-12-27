import { parseShow } from "../show";

describe("show", () => {
  describe("parseShow", () => {
    test("returns `unknown` given no show", () => {
      expect(parseShow({})).toEqual("unknown");
    });

    test("returns `unknown` given unsupported show", () => {
      expect(parseShow({ type: "test" })).toEqual("unknown");
    });

    test("returns show given supported show", () => {
      expect(parseShow({ type: "1" })).toEqual("family guy");
    });
  });
});
