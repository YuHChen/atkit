import { parseSkills } from "../skill";

describe("skill", () => {
  describe("parseSkills", () => {
    test("returns undefined given no skill", () => {
      expect(parseSkills({}, "character")).toBeUndefined();
    });

    test("returns `unknown` given unsupported skill", () => {
      expect(
        parseSkills(
          {
            skill: "test",
          },
          "character",
        ),
      ).toEqual([
        {
          name: "unknown",
          value: "unknown",
        },
      ]);
    });

    test("returns skill given supported skill", () => {
      expect(parseSkills({ skill: "armored" }, "character")).toEqual([
        {
          name: "sturdy",
          value: "unknown",
        },
      ]);
    });

    test("returns skills given mixed skills", () => {
      expect(
        parseSkills(
          {
            skill: [
              "armored",
              {
                id: "barrier",
                x: "10",
                y: "1",
              },
              {
                id: "heal",
                x: "20",
                y: "animal",
              },
              {
                id: "test",
                x: "99",
                s: "strike",
              },
            ],
          },
          "character",
        ),
      ).toEqual([
        {
          name: "sturdy",
          value: "unknown",
        },
        {
          name: "shield",
          value: "10",
          linkedSkill: undefined,
          modifier: "family guy",
        },
        {
          name: "heal",
          value: "20",
          linkedSkill: undefined,
          modifier: "animal",
        },
        {
          name: "unknown",
          value: "99",
          linkedSkill: "punch",
          modifier: undefined,
        },
      ]);
    });

    test("returns skills given combo card type", () => {
      expect(
        parseSkills({ skill: { id: "armored", x: "10" } }, "combo"),
      ).toEqual([
        {
          name: "sturdy",
          value: "*",
          linkedSkill: undefined,
          modifier: undefined,
        },
      ]);
    });
  });
});
