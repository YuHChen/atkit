import { renderHook, waitFor } from "@testing-library/react";
import { AnimationThrowdownApi, ApiResult } from "../api/types";
import { Hooks, HOOKS } from "../hooks";

describe("hooks", () => {
  describe("useCardsData", () => {
    const mockFetchCardsData = vi.fn();
    const api = {
      fetchCardsData: mockFetchCardsData,
      fetchCombosData: () => Promise.reject(new Error("should not be called")),
    } satisfies AnimationThrowdownApi;

    const useCardsDataTestHelper = async (
      mockValue: ApiResult,
      expectations: (r: ReturnType<Hooks["useCardsData"]>) => void,
    ) => {
      mockFetchCardsData.mockResolvedValueOnce(mockValue);

      const { result } = renderHook(HOOKS.useCardsData, { initialProps: api });

      // intially undefined while loading
      expect(result.current).toBeUndefined();

      // wait for async updates
      await waitFor(() => {
        expect(result.current).not.toBeUndefined();
      });
      expectations(result.current);
    };

    beforeEach(() => {
      vi.restoreAllMocks();
    });

    test("returns empty data given unexpected response shapes", async () => {
      const checkEmpty = (actual: ReturnType<Hooks["useCardsData"]>) =>
        expect(actual).toHaveLength(0);

      await useCardsDataTestHelper(undefined, checkEmpty);
      await useCardsDataTestHelper(["unexpected"], checkEmpty);
      await useCardsDataTestHelper({ test: "unexpected" }, checkEmpty);
      await useCardsDataTestHelper({ test: ["unexpected"] }, checkEmpty);
    });

    test("returns transformed data given expected response shape", async () => {
      await useCardsDataTestHelper(
        {
          "0": {},
          "1": {
            name: "test",
            rarity: "1",

            card_type: "character",
            type: "1",

            id: "1",
            set: "1",
          },
          "2": {
            name: "test 2",
            rarity: "1",
            trait: "animal",

            attack: "12",
            health: "34",

            skill: "armored",

            card_type: "character",
            type: "1",

            id: "2",
            set: "9999",

            character: "fg_test",

            combo_card_id: "combo 1",

            commander: "0",
            defense_card_id: "defense 1",

            linked_card_id: "link 1",
            hidden: "1",
          },
          "3": {
            name: "test 3",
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

            id: "3",
            set: "1001",
          },
          "4": {
            name: "test 4",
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

            id: "4",
            set: "1",
          },
        },
        (actual) => {
          expect(actual).toStrictEqual([
            {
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
            },
            {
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
            },
            {
              name: "test 2",
              rarity: "common",
              traits: ["animal"],

              attack: "12",
              health: "34",

              skills: [
                {
                  name: "sturdy",
                  value: "unknown",
                },
              ],

              type: "hidden",
              show: "family guy",

              id: "2",
              set: {
                id: "9999",
                desc: "hidden",
              },

              character: "fg_test",

              comboId: "combo 1",

              commander: "0",
              defenseId: "defense 1",

              linkedId: "link 1",
              hidden: "1",
            },
            {
              name: "test 3",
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

              id: "3",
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
            },
            {
              name: "test 4",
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

              id: "4",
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
            },
          ]);
        },
      );
    });
  });

  describe("useCombosData", () => {
    const mockFetchCardsData = vi.fn();
    const mockFetchCombosData = vi.fn();
    const api = {
      fetchCardsData: mockFetchCardsData,
      fetchCombosData: mockFetchCombosData,
    } satisfies AnimationThrowdownApi;

    const useCombosDataTestHelper = async (
      mockValue: ApiResult,
      expectations: (r: ReturnType<Hooks["useCombosData"]>) => void,
    ) => {
      mockFetchCardsData.mockResolvedValueOnce({
        "1": { id: "1" },
        "2": { id: "2" },
        "3": { id: "3" },
        "4": { id: "4" },
        "5": { id: "5" },
      });
      mockFetchCombosData.mockResolvedValueOnce(mockValue);

      const { result } = renderHook(HOOKS.useCombosData, { initialProps: api });

      // intially undefined while loading
      expect(result.current).toBeUndefined();

      // wait for async updates
      await waitFor(() => {
        expect(result.current).not.toBeUndefined();
      });
      expectations(result.current);
    };

    beforeEach(() => {
      vi.restoreAllMocks();
    });

    test("returns empty data given unexpected response shapes", async () => {
      const checkEmpty = (actual: ReturnType<Hooks["useCombosData"]>) =>
        expect(actual).toHaveLength(0);

      await useCombosDataTestHelper(undefined, checkEmpty);
      await useCombosDataTestHelper(["unexpected"], checkEmpty);
      await useCombosDataTestHelper({ test: ["unexpected"] }, checkEmpty);
    });

    test("returns transformed data given expected response shape", async () => {
      await useCombosDataTestHelper(
        {
          "1~2": "3",
          "1~4": "3",
          "1~5": "6",
        },
        (actual) => {
          expect(actual).toStrictEqual([
            {
              name: "undefined",
              id: "3",
              recipes: [
                {
                  first: "1",
                  second: "2",
                },
                {
                  first: "1",
                  second: "4",
                },
              ],
            },
            {
              name: "unknown",
              id: "6",
              recipes: [
                {
                  first: "1",
                  second: "5",
                },
              ],
            },
          ]);
        },
      );
    });
  });
});
