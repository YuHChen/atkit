import { renderHook, waitFor } from "@testing-library/react";
import { ApiResult, RawAnimationThrowdownApi } from "../api/types";
import { Card } from "../core/card";
import { Hooks, HOOKS, RecipeIngredient } from "../hooks";

describe("hooks", () => {
  describe("useCardsData", () => {
    const mockFetchCardsData = vi.fn();
    const api = {
      fetchCardsData: mockFetchCardsData,
      fetchCombosData: () => Promise.reject(new Error("should not be called")),
    } satisfies RawAnimationThrowdownApi;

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
    } satisfies RawAnimationThrowdownApi;

    const useCombosDataTestHelper = async (
      mockValue: ApiResult,
      expectations: (r: ReturnType<Hooks["useCombosData"]>) => void,
    ) => {
      mockFetchCardsData.mockResolvedValueOnce({
        "1": { id: "1", card_type: "character" },
        "2": { id: "2", card_type: "object" },
        "3": { id: "3", card_type: "combo" },
        "4": { id: "4", card_type: "object" },
        "5": { id: "5", card_type: "object" },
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

    const recipeIngredientTestHelper = (id: Card["id"]): RecipeIngredient => ({
      name: "undefined",
      rarity: "unknown",

      attack: undefined,
      health: undefined,

      skills: undefined,

      id,
    });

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
          "5~1": "6",
          // invalid combos
          "1": "incomplete",
          "1~1": "characters only",
          "2~2": "objects only",
        },
        (actual) => {
          expect(actual).toStrictEqual([
            {
              name: "unknown",
              id: "incomplete",
              recipes: [],
            },
            {
              name: "undefined",
              id: "3",
              recipes: [
                {
                  character: recipeIngredientTestHelper("1"),
                  object: recipeIngredientTestHelper("2"),
                },
                {
                  character: recipeIngredientTestHelper("1"),
                  object: recipeIngredientTestHelper("4"),
                },
              ],
            },
            {
              name: "unknown",
              id: "6",
              recipes: [
                {
                  character: recipeIngredientTestHelper("1"),
                  object: recipeIngredientTestHelper("5"),
                },
              ],
            },
            {
              name: "unknown",
              id: "characters only",
              recipes: [],
            },
            {
              name: "unknown",
              id: "objects only",
              recipes: [],
            },
          ]);
        },
      );
    });
  });
});
